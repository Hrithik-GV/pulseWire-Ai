import { RefreshCw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NAV_TABS, formatTimestamp } from '@/lib/newsroom'

export function SidebarNav({
  activeTab,
  onSelectTab,
  counts = {},
  syncError,
  lastSyncedAt,
  onRefresh,
}) {
  return (
    <aside className="sticky top-0 z-30 flex w-full flex-col justify-between gap-4 border-b-2 border-border bg-secondary-background p-5 md:h-screen md:w-72 md:shrink-0 md:overflow-y-auto md:border-r-2 md:border-b-0">
      <div>
        <div className="mb-4 border-b-2 border-border pb-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-black tracking-tight uppercase">
              PulseWire AI
            </h1>
            <Badge
              className={
                syncError
                  ? 'bg-[var(--chart-2)] text-white'
                  : 'bg-[var(--chart-4)] text-black'
              }
            >
              {syncError ? 'Offline' : 'Live'}
            </Badge>
          </div>
          <p className="mt-1 text-xs font-medium opacity-75">
            Autonomous AI Newsroom
          </p>
        </div>

        <nav
          aria-label="Newsroom sections"
          className="flex flex-row gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible md:pb-0"
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            const count = counts[tab.id]
            return (
              <Button
                key={tab.id}
                type="button"
                variant={isActive ? 'default' : 'neutral'}
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className="justify-between gap-3 whitespace-nowrap"
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  {tab.label}
                </span>
                {typeof count === 'number' && (
                  <Badge
                    variant={isActive ? 'neutral' : 'default'}
                    className="px-2 py-0 text-[11px] font-black tabular-nums"
                  >
                    {count}
                  </Badge>
                )}
              </Button>
            )
          })}
        </nav>
      </div>

      <div className="hidden rounded-base border-2 border-border bg-background p-3 shadow-shadow md:block">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase">Auto-Sync (8s)</span>
          <Button
            type="button"
            size="icon-xs"
            variant="neutral"
            onClick={onRefresh}
            aria-label="Refresh dashboard data"
            title="Refresh dashboard data"
          >
            <RefreshCw size={14} />
          </Button>
        </div>
        <p className="mt-1.5 font-mono text-[11px] opacity-80">
          {lastSyncedAt
            ? `Updated: ${formatTimestamp(lastSyncedAt)}`
            : 'Waiting for initial sync...'}
        </p>
      </div>
    </aside>
  )
}
