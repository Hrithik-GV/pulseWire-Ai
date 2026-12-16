import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NAV_TABS } from '@/lib/newsroom'

export function SidebarNav({ activeTab, onSelectTab }) {
  return (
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

      <nav
        aria-label="Newsroom sections"
        className="flex flex-row gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible md:pb-0"
      >
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <Button
              key={tab.id}
              type="button"
              variant={isActive ? 'default' : 'neutral'}
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className="justify-start gap-3 whitespace-nowrap"
            >
              <Icon size={18} />
              {tab.label}
            </Button>
          )
        })}
      </nav>
    </aside>
  )
}
