import {
  Newspaper,
  Cpu,
  CheckCircle,
  Send,
  RefreshCw,
} from 'lucide-react'

export const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: Cpu },
  { id: 'news', label: 'News & Sources', icon: Newspaper },
  { id: 'workflows', label: 'Agent Workflow', icon: RefreshCw },
  { id: 'articles', label: 'Articles & Publish', icon: CheckCircle },
  { id: 'logs', label: 'Publish History', icon: Send },
]

export const POLL_INTERVAL_MS = 8000

/**
 * Extracts a human-readable error message from Axios/FastAPI errors.
 */
export function getApiErrorMessage(err, fallback = 'An unexpected error occurred.') {
  if (!err) return fallback

  const detail = err.response?.data?.detail
  if (typeof detail === 'string' && detail.trim()) {
    return detail
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const messages = detail
      .map((item) => item?.msg || (typeof item === 'string' ? item : null))
      .filter(Boolean)
    if (messages.length > 0) {
      return messages.join('; ')
    }
  }

  const message = err.response?.data?.message
  if (typeof message === 'string' && message.trim()) {
    return message
  }

  if (err.code === 'ECONNABORTED') {
    return 'Request timed out. Please check the backend server and try again.'
  }

  if (typeof err.message === 'string' && err.message.trim()) {
    return err.message
  }

  return fallback
}

/**
 * Safely formats ISO timestamps without rendering "Invalid Date".
 */
export function formatTimestamp(value) {
  if (!value) return 'Unknown date'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date'
  }
  return date.toLocaleString()
}

/**
 * Validates external URLs to allow only http/https protocols.
 */
export function getSafeExternalUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return null
  try {
    const parsed = new URL(url.trim())
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href
    }
    return null
  } catch {
    return null
  }
}

/**
 * Extracts plain text from RSS summaries that may contain HTML markup or entities.
 */
export function stripHtmlTags(text) {
  if (typeof text !== 'string' || !text.trim()) return ''
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(text, 'text/html')
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
  }
  return text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function formatChannelSummary(name, result) {
  if (!result || typeof result !== 'object') return `${name}: unknown`
  if (result.status === 'published') return `${name}: published`
  if (result.status === 'skipped') {
    return `${name}: skipped (${result.reason || 'not configured'})`
  }
  if (result.status === 'failed') {
    return `${name}: failed (${result.error || 'delivery error'})`
  }
  return `${name}: ${result.status || 'unknown'}`
}

/**
 * Translates backend Telegram/Discord publish results into accurate toast feedback.
 */
export function getPublishFeedback(responseData) {
  const results = responseData?.results
  if (!results || typeof results !== 'object') {
    return {
      type: 'success',
      title: 'Article Published',
      description: 'Publishing workflow executed.',
    }
  }

  const tg = results.telegram
  const discord = results.discord
  const channels = [tg, discord].filter(Boolean)
  const publishedCount = channels.filter((c) => c.status === 'published').length
  const failedCount = channels.filter((c) => c.status === 'failed').length

  if (publishedCount === channels.length && publishedCount > 0) {
    return {
      type: 'success',
      title: 'Article Published',
      description: 'Dispatched to Telegram and Discord channels.',
    }
  }

  const details = [
    formatChannelSummary('Telegram', tg),
    formatChannelSummary('Discord', discord),
  ].join(' | ')

  if (publishedCount > 0) {
    return {
      type: 'warning',
      title: 'Partially Published',
      description: details,
    }
  }

  if (failedCount > 0) {
    return {
      type: 'error',
      title: 'Channel Delivery Failed',
      description: details,
    }
  }

  return {
    type: 'warning',
    title: 'Publishing Skipped',
    description: details,
  }
}

const STATUS_BADGE_CLASSES = {
  completed: 'bg-[var(--chart-4)] text-black',
  published: 'bg-[var(--chart-4)] text-black',
  verified: 'bg-[var(--chart-4)] text-black',
  processed: 'bg-[var(--chart-4)] text-black',
  running: 'bg-[var(--chart-3)] text-black',
  queued: 'bg-[var(--chart-3)] text-black',
  collected: 'bg-[var(--chart-3)] text-black',
  skipped: 'bg-[var(--chart-3)] text-black',
  partially_verified: 'bg-[var(--chart-3)] text-black',
  failed: 'bg-[var(--chart-2)] text-white',
}

/**
 * Maps workflow, article, or channel status values to Neo-Brutalism accent classes.
 */
export function getStatusBadgeClass(status) {
  if (!status || typeof status !== 'string') return ''
  const normalized = status.trim().toLowerCase().replace(/\s+/g, '_')
  return STATUS_BADGE_CLASSES[normalized] || ''
}
