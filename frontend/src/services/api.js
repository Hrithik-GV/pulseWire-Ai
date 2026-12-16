import axios from 'axios'

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
const normalizedBaseUrl = rawBaseUrl.trim().replace(/\/+$/, '')

const api = axios.create({
  baseURL: normalizedBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// RSS fetching and external publishing can take longer than standard reads
const LONG_REQUEST_TIMEOUT_MS = 45000

export const fetchRssNews = () =>
  api.post('/api/news/fetch', undefined, { timeout: LONG_REQUEST_TIMEOUT_MS })

export const getNewsList = (config) => api.get('/api/news/', config)

export const runWorkflow = () => api.post('/api/workflows/run')

export const getWorkflows = (config) => api.get('/api/workflows/', config)

export const getArticles = (config) => api.get('/api/workflows/articles', config)

export const publishArticle = (workflowId) =>
  api.post(`/api/publish/${encodeURIComponent(workflowId)}`, undefined, {
    timeout: LONG_REQUEST_TIMEOUT_MS,
  })

export const getPublishLogs = (config) => api.get('/api/publish/logs', config)

/**
 * Fetches all dashboard collections concurrently without letting one failing
 * endpoint discard data from the remaining endpoints.
 */
export async function fetchDashboardSnapshot(signal) {
  const requestConfig = signal ? { signal } : undefined

  const results = await Promise.allSettled([
    getNewsList(requestConfig),
    getWorkflows(requestConfig),
    getArticles(requestConfig),
    getPublishLogs(requestConfig),
  ])

  const [newsResult, workflowsResult, articlesResult, logsResult] = results

  const extractList = (result, key) => {
    if (result.status !== 'fulfilled') {
      return { ok: false, items: null, error: result.reason }
    }
    const items = result.value?.data?.[key]
    return { ok: true, items: Array.isArray(items) ? items : [], error: null }
  }

  return {
    news: extractList(newsResult, 'articles'),
    workflows: extractList(workflowsResult, 'workflows'),
    articles: extractList(articlesResult, 'articles'),
    logs: extractList(logsResult, 'logs'),
  }
}

export default api
