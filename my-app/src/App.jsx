import { useState, useEffect } from 'react'
import {
  Newspaper,
  Cpu,
  CheckCircle,
  Send,
  RefreshCw,
  Play,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { toast } from '@/components/ui/toast'
import {
  fetchRssNews,
  getNewsList,
  runWorkflow,
  getWorkflows,
  getArticles,
  publishArticle,
  getPublishLogs,
} from './services/api'

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: Cpu },
  { id: 'news', label: 'News & Sources', icon: Newspaper },
  { id: 'workflows', label: 'Agent Workflow', icon: RefreshCw },
  { id: 'articles', label: 'Articles & Publish', icon: CheckCircle },
  { id: 'logs', label: 'Publish History', icon: Send },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [news, setNews] = useState([])
  const [workflows, setWorkflows] = useState([])
  const [articles, setArticles] = useState([])
  const [logs, setLogs] = useState([])
  const [loadingAction, setLoadingAction] = useState('')

  const loadAllData = async () => {
    try {
      const [newsRes, wfRes, artRes, logRes] = await Promise.all([
        getNewsList(),
        getWorkflows(),
        getArticles(),
        getPublishLogs(),
      ])
      setNews(newsRes.data.articles || [])
      setWorkflows(wfRes.data.workflows || [])
      setArticles(artRes.data.articles || [])
      setLogs(logRes.data.logs || [])
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    }
  }

  useEffect(() => {
    loadAllData()
    const interval = setInterval(loadAllData, 8000)
    return () => clearInterval(interval)
  }, [])

  const handleFetchNews = async () => {
    setLoadingAction('fetching')
    try {
      await fetchRssNews()
      await loadAllData()
      toast.add({
        title: 'RSS Feeds Updated',
        description: 'Latest articles fetched from configured sources.',
        type: 'success',
      })
    } catch (err) {
      toast.add({
        title: 'Fetch Failed',
        description: err.response?.data?.detail || 'Could not fetch RSS feeds.',
        type: 'error',
      })
    } finally {
      setLoadingAction('')
    }
  }

  const handleRunWorkflow = async () => {
    setLoadingAction('running')
    try {
      await runWorkflow()
      setActiveTab('workflows')
      await loadAllData()
      toast.add({
        title: 'AI Newsroom Started',
        description: 'Autonomous agents are processing collected news.',
        type: 'success',
      })
    } catch (err) {
      toast.add({
        title: 'Workflow Error',
        description: err.response?.data?.detail || 'Failed to start workflow.',
        type: 'error',
      })
    } finally {
      setLoadingAction('')
    }
  }

  const handlePublish = async (workflowId) => {
    setLoadingAction(workflowId)
    try {
      await publishArticle(workflowId)
      await loadAllData()
      toast.add({
        title: 'Article Published',
        description: 'Dispatched to Telegram and Discord channels.',
        type: 'success',
      })
    } catch (err) {
      toast.add({
        title: 'Publishing Failed',
        description: err.response?.data?.detail || 'Publishing failed.',
        type: 'error',
      })
    } finally {
      setLoadingAction('')
    }
  }

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-background text-foreground md:flex-row">
        {/* Sidebar */}
        <aside className="flex w-full flex-col gap-2 border-b-2 border-border bg-secondary-background p-5 md:w-64 md:border-r-2 md:border-b-0">
          <div className="mb-4 border-b-2 border-border pb-4">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-xl font-black tracking-tight uppercase">
                PulseWire AI
              </h1>
              <Badge>Live</Badge>
            </div>
            <p className="mt-1 text-xs font-medium opacity-75">
              Autonomous AI Newsroom
            </p>
          </div>

          <nav className="flex flex-row gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible md:pb-0">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <Button
                  key={tab.id}
                  type="button"
                  variant={isActive ? 'default' : 'neutral'}
                  onClick={() => setActiveTab(tab.id)}
                  className="justify-start gap-3 whitespace-nowrap"
                >
                  <Icon size={18} />
                  {tab.label}
                </Button>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {/* Top Action Bar */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b-2 border-border pb-5">
            <div>
              <h2 className="text-3xl font-black tracking-tight capitalize">
                {NAV_TABS.find((t) => t.id === activeTab)?.label || activeTab}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="neutral"
                onClick={handleFetchNews}
                disabled={loadingAction === 'fetching'}
                className="gap-2"
              >
                <RefreshCw
                  size={16}
                  className={loadingAction === 'fetching' ? 'animate-spin' : ''}
                />
                {loadingAction === 'fetching'
                  ? 'Fetching RSS...'
                  : 'Fetch Latest News'}
              </Button>
              <Button
                type="button"
                onClick={handleRunWorkflow}
                disabled={loadingAction === 'running'}
                className="gap-2"
              >
                <Play size={16} />
                {loadingAction === 'running'
                  ? 'Starting Agents...'
                  : 'Run AI Newsroom'}
              </Button>
            </div>
          </div>

          {/* 1. Dashboard Overview */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="font-bold uppercase">
                    Collected News
                  </CardDescription>
                  <CardTitle className="text-4xl font-black">
                    {news.length}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="neutral">RSS Items</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="font-bold uppercase">
                    Workflow Runs
                  </CardDescription>
                  <CardTitle className="text-4xl font-black">
                    {workflows.length}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="neutral">Agent Executions</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="font-bold uppercase">
                    Generated Articles
                  </CardDescription>
                  <CardTitle className="text-4xl font-black">
                    {articles.length}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="neutral">Ready for Review</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="font-bold uppercase">
                    Published Posts
                  </CardDescription>
                  <CardTitle className="text-4xl font-black">
                    {logs.length}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge>Dispatched</Badge>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 2. Raw News Feed */}
          {activeTab === 'news' && (
            <div className="space-y-4">
              {news.length === 0 ? (
                <Card>
                  <CardContent className="py-10 text-center font-medium">
                    No news articles collected yet. Click &ldquo;Fetch Latest
                    News&rdquo; to pull RSS feeds.
                  </CardContent>
                </Card>
              ) : (
                news.map((item, idx) => (
                  <Card key={item.id || idx}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge>{item.source}</Badge>
                            {item.status && (
                              <Badge variant="neutral">{item.status}</Badge>
                            )}
                          </div>
                          <CardTitle className="text-xl font-bold">
                            {item.title}
                          </CardTitle>
                        </div>
                        {item.link && (
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-secondary-background shadow-shadow transition-transform hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
                            aria-label="Open original source"
                          >
                            <ExternalLink size={18} />
                          </a>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed">{item.summary}</p>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* 3. Agent Workflows */}
          {activeTab === 'workflows' && (
            <div className="space-y-4">
              {workflows.length === 0 ? (
                <Card>
                  <CardContent className="py-10 text-center font-medium">
                    No agent workflows triggered yet. Click &ldquo;Run AI
                    Newsroom&rdquo; to start processing.
                  </CardContent>
                </Card>
              ) : (
                workflows.map((wf) => (
                  <Card key={wf.workflow_id}>
                    <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                      <div className="space-y-1">
                        <p className="text-lg font-bold">{wf.article_title}</p>
                        <p className="font-mono text-xs opacity-75">
                          ID: {wf.workflow_id}
                        </p>
                        {wf.error && (
                          <p className="mt-2 rounded-base border-2 border-border bg-red-200 px-3 py-1.5 text-xs font-bold text-black">
                            {wf.error}
                          </p>
                        )}
                      </div>
                      <Badge
                        variant={
                          wf.status === 'completed' ? 'default' : 'neutral'
                        }
                        className="uppercase"
                      >
                        {wf.status}
                      </Badge>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* 4. Generated Articles & Approval */}
          {activeTab === 'articles' && (
            <div className="space-y-6">
              {articles.length === 0 ? (
                <Card>
                  <CardContent className="py-10 text-center font-medium">
                    No generated articles waiting for review.
                  </CardContent>
                </Card>
              ) : (
                articles.map((art) => (
                  <Card key={art.workflow_id}>
                    <CardHeader>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                          <Badge variant="neutral" className="gap-1.5">
                            <AlertTriangle size={14} />
                            {art.verification_status}
                          </Badge>
                          <CardTitle className="text-2xl font-black">
                            {art.headline}
                          </CardTitle>
                          <CardDescription className="text-sm text-foreground">
                            {art.summary}
                          </CardDescription>
                        </div>

                        <Button
                          type="button"
                          variant={art.published ? 'neutral' : 'default'}
                          onClick={() => handlePublish(art.workflow_id)}
                          disabled={
                            art.published || loadingAction === art.workflow_id
                          }
                          className="shrink-0"
                        >
                          {art.published
                            ? 'Published ✓'
                            : loadingAction === art.workflow_id
                              ? 'Publishing...'
                              : 'Approve & Publish'}
                        </Button>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-5">
                      <div className="rounded-base border-2 border-border bg-secondary-background p-4">
                        <p className="mb-2 text-xs font-black tracking-wider uppercase">
                          Fact-Check Notes
                        </p>
                        <ul className="list-inside list-disc space-y-1 text-sm">
                          {(art.verification_notes || []).map((note, i) => (
                            <li key={i}>{note}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="rounded-base border-2 border-border bg-secondary-background p-4">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-black tracking-wider uppercase">
                              Telegram Draft
                            </span>
                            <Badge variant="neutral">Telegram</Badge>
                          </div>
                          <p className="text-sm whitespace-pre-line">
                            {art.telegram_post}
                          </p>
                        </div>

                        <div className="rounded-base border-2 border-border bg-secondary-background p-4">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-black tracking-wider uppercase">
                              Discord Draft
                            </span>
                            <Badge variant="neutral">Discord</Badge>
                          </div>
                          <p className="text-sm whitespace-pre-line">
                            {art.discord_post}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* 5. Publish History */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              {logs.length === 0 ? (
                <Card>
                  <CardContent className="py-10 text-center font-medium">
                    No articles have been published yet.
                  </CardContent>
                </Card>
              ) : (
                logs.map((log, i) => (
                  <Card key={log.id || i}>
                    <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                      <div>
                        <p className="font-bold">{log.headline}</p>
                        <p className="mt-1 font-mono text-xs opacity-75">
                          {new Date(log.published_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="neutral">
                          Telegram: {log.telegram?.status || 'N/A'}
                        </Badge>
                        <Badge variant="neutral">
                          Discord: {log.discord?.status || 'N/A'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}