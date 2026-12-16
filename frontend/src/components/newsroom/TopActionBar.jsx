import { AlertTriangle, Play, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NAV_TABS } from '@/lib/newsroom'

export function TopActionBar({
  activeTab,
  isFetchingNews,
  isRunningWorkflow,
  syncError,
  onFetchNews,
  onRunWorkflow,
  onRetrySync,
}) {
  const activeLabel =
    NAV_TABS.find((tab) => tab.id === activeTab)?.label || activeTab

  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-border pb-5">
        <div>
          <h2 className="text-3xl font-black tracking-tight capitalize">
            {activeLabel}
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="neutral"
            onClick={onFetchNews}
            disabled={isFetchingNews}
            className="gap-2"
          >
            <RefreshCw
              size={16}
              className={isFetchingNews ? 'animate-spin' : ''}
            />
            {isFetchingNews ? 'Fetching RSS...' : 'Fetch Latest News'}
          </Button>
          <Button
            type="button"
            onClick={onRunWorkflow}
            disabled={isRunningWorkflow}
            className="gap-2"
          >
            <Play size={16} />
            {isRunningWorkflow ? 'Starting Agents...' : 'Run AI Newsroom'}
          </Button>
        </div>
      </div>

      {syncError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-base border-2 border-border bg-red-200 px-4 py-3 text-sm font-bold text-black shadow-shadow"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="shrink-0" />
            <span>Backend sync issue: {syncError}</span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="neutral"
            onClick={onRetrySync}
          >
            Retry
          </Button>
        </div>
      )}
    </div>
  )
}
