import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { formatTimestamp, getStatusBadgeClass } from '@/lib/newsroom'

export function WorkflowsTab({ workflows, isLoading }) {
  if (isLoading && workflows.length === 0) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-24 w-full" />
        ))}
      </div>
    )
  }

  if (workflows.length === 0) {
    return (
      <Empty className="bg-secondary-background">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <RefreshCw />
          </EmptyMedia>
          <EmptyTitle className="text-base font-black uppercase">
            No Agent Workflows Yet
          </EmptyTitle>
          <EmptyDescription>
            Click &ldquo;Run AI Newsroom&rdquo; to trigger the 5-agent CrewAI
            pipeline on the next collected story.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="space-y-4">
      {workflows.map((wf, idx) => {
        const isActive = wf.status === 'running' || wf.status === 'queued'
        const timestamp = wf.updated_at || wf.created_at

        return (
          <Card key={wf.workflow_id || idx} className="bg-secondary-background">
            <CardContent className="space-y-3 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-lg font-bold">
                    {wf.article_title || 'Untitled Workflow'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs opacity-75">
                    <span>ID: {wf.workflow_id || 'N/A'}</span>
                    {timestamp && <span>{formatTimestamp(timestamp)}</span>}
                  </div>
                </div>
                <Badge
                  variant="neutral"
                  className={`gap-1.5 uppercase ${getStatusBadgeClass(wf.status)}`}
                >
                  {isActive && <Spinner className="size-3" />}
                  {wf.status || 'unknown'}
                </Badge>
              </div>

              {wf.error && (
                <Alert className="bg-[var(--chart-2)] text-white shadow-none">
                  <AlertTriangle className="size-4" />
                  <AlertTitle className="text-xs font-black uppercase">
                    Execution Error
                  </AlertTitle>
                  <AlertDescription className="text-xs text-white">
                    {wf.error}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
