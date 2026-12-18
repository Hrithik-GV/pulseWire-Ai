import { useState, useEffect, useCallback, useRef } from 'react'
import axios from 'axios'
import { toast } from '@/components/ui/toast'
import {
  fetchDashboardSnapshot,
  fetchRssNews,
  runWorkflow,
  publishArticle,
} from '@/services/api'
import {
  POLL_INTERVAL_MS,
  getApiErrorMessage,
  getPublishFeedback,
} from '@/lib/newsroom'

export function useNewsroomData({ onWorkflowStarted } = {}) {
  const [news, setNews] = useState([])
  const [workflows, setWorkflows] = useState([])
  const [articles, setArticles] = useState([])
  const [logs, setLogs] = useState([])

  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [syncError, setSyncError] = useState(null)
  const [lastSyncedAt, setLastSyncedAt] = useState(null)

  const [isFetchingNews, setIsFetchingNews] = useState(false)
  const [isRunningWorkflow, setIsRunningWorkflow] = useState(false)
  const [publishingIds, setPublishingIds] = useState(() => new Set())

  const isMountedRef = useRef(true)
  const inFlightRef = useRef(false)
  const requestSeqRef = useRef(0)
  const activeAbortRef = useRef(null)

  const loadAllData = useCallback(async ({ force = false } = {}) => {
    if (inFlightRef.current && !force) {
      return
    }

    if (force && activeAbortRef.current) {
      activeAbortRef.current.abort()
    }

    const controller = new AbortController()
    activeAbortRef.current = controller
    const seq = ++requestSeqRef.current
    inFlightRef.current = true

    try {
      const snapshot = await fetchDashboardSnapshot(controller.signal)

      if (!isMountedRef.current || seq !== requestSeqRef.current) {
        return
      }

      if (snapshot.news.ok) setNews(snapshot.news.items)
      if (snapshot.workflows.ok) setWorkflows(snapshot.workflows.items)
      if (snapshot.articles.ok) setArticles(snapshot.articles.items)
      if (snapshot.logs.ok) setLogs(snapshot.logs.items)

      const firstError = [
        snapshot.news.error,
        snapshot.workflows.error,
        snapshot.articles.error,
        snapshot.logs.error,
      ].find((err) => err && !axios.isCancel(err))

      if (firstError) {
        setSyncError(
          getApiErrorMessage(
            firstError,
            'Unable to reach one or more backend services.',
          ),
        )
      } else {
        setSyncError(null)
        setLastSyncedAt(new Date().toISOString())
      }
    } catch (err) {
      if (axios.isCancel(err) || !isMountedRef.current || seq !== requestSeqRef.current) {
        return
      }
      setSyncError(getApiErrorMessage(err, 'Failed to fetch dashboard data.'))
    } finally {
      if (seq === requestSeqRef.current) {
        inFlightRef.current = false
        if (isMountedRef.current) {
          setIsInitialLoading(false)
        }
      }
    }
  }, [])

  useEffect(() => {
    isMountedRef.current = true
    loadAllData({ force: true })

    const interval = setInterval(() => {
      loadAllData()
    }, POLL_INTERVAL_MS)

    return () => {
      isMountedRef.current = false
      clearInterval(interval)
      if (activeAbortRef.current) {
        activeAbortRef.current.abort()
      }
    }
  }, [loadAllData])

  const handleFetchNews = useCallback(async () => {
    if (isFetchingNews) return
    setIsFetchingNews(true)
    try {
      const response = await fetchRssNews()
      await loadAllData({ force: true })

      const details = response?.data?.details
      const description =
        details && typeof details.inserted === 'number'
          ? `Added ${details.inserted} new article(s) (${details.duplicates_skipped ?? 0} duplicates skipped).`
          : 'Latest articles fetched from configured sources.'

      toast.add({
        title: 'RSS Feeds Updated',
        description,
        type: 'success',
      })
    } catch (err) {
      toast.add({
        title: 'Fetch Failed',
        description: getApiErrorMessage(err, 'Could not fetch RSS feeds.'),
        type: 'error',
      })
    } finally {
      if (isMountedRef.current) {
        setIsFetchingNews(false)
      }
    }
  }, [isFetchingNews, loadAllData])

  const handleRunWorkflow = useCallback(async () => {
    if (isRunningWorkflow) return
    setIsRunningWorkflow(true)
    try {
      const response = await runWorkflow()
      onWorkflowStarted?.()
      await loadAllData({ force: true })

      const articleTitle = response?.data?.article_title
      toast.add({
        title: 'AI Newsroom Started',
        description: articleTitle
          ? `Processing "${articleTitle}" with autonomous agents.`
          : 'Autonomous agents are processing collected news.',
        type: 'success',
      })
    } catch (err) {
      toast.add({
        title: 'Workflow Error',
        description: getApiErrorMessage(err, 'Failed to start workflow.'),
        type: 'error',
      })
    } finally {
      if (isMountedRef.current) {
        setIsRunningWorkflow(false)
      }
    }
  }, [isRunningWorkflow, loadAllData, onWorkflowStarted])

  const handlePublish = useCallback(
    async (workflowId) => {
      if (!workflowId || publishingIds.has(workflowId)) return

      setPublishingIds((prev) => {
        const next = new Set(prev)
        next.add(workflowId)
        return next
      })

      try {
        const response = await publishArticle(workflowId)
        await loadAllData({ force: true })

        const feedback = getPublishFeedback(response?.data)
        toast.add(feedback)
      } catch (err) {
        toast.add({
          title: 'Publishing Failed',
          description: getApiErrorMessage(err, 'Publishing failed.'),
          type: 'error',
        })
      } finally {
        if (isMountedRef.current) {
          setPublishingIds((prev) => {
            const next = new Set(prev)
            next.delete(workflowId)
            return next
          })
        }
      }
    },
    [loadAllData, publishingIds],
  )

  return {
    news,
    workflows,
    articles,
    logs,
    isInitialLoading,
    syncError,
    lastSyncedAt,
    isFetchingNews,
    isRunningWorkflow,
    isPublishing: (workflowId) => publishingIds.has(workflowId),
    refreshData: () => loadAllData({ force: true }),
    handleFetchNews,
    handleRunWorkflow,
    handlePublish,
  }
}
