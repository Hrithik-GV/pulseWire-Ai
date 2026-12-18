import { AlertTriangle, Play, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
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
          <p className="text-xs font-black tracking-wider uppercase opacity-70">
            Editorial Control Center
          </p>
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
            {isRunningWorkflow ? <Spinner /> : <Play size={16} />}
            {isRunningWorkflow ? 'Starting Agents...' : 'Run AI Newsroom'}
          </Button>
        </div>
      </div>

      {syncError && (
        <Alert className="bg-[var(--chart-2)] text-white">
          <AlertTriangle className="size-4" />
          <AlertTitle className="font-black uppercase">
            Backend Sync Issue
          </AlertTitle>
          <AlertDescription className="flex w-full flex-wrap items-center justify-between gap-3 text-white">
            <span>{syncError}</span>
            <Button
              type="button"
              size="xs"
              variant="neutral"
              onClick={onRetrySync}
            >
              Retry Sync
            </Button>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
