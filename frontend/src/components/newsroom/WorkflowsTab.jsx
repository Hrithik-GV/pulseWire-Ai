import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export function WorkflowsTab({ workflows, isLoading }) {
  if (isLoading && workflows.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center font-medium">
          Loading agent workflows...
        </CardContent>
      </Card>
    )
  }

  if (workflows.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center font-medium">
          No agent workflows triggered yet. Click &ldquo;Run AI Newsroom&rdquo;
          to start processing.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {workflows.map((wf, idx) => (
        <Card key={wf.workflow_id || idx}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
            <div className="space-y-1">
              <p className="text-lg font-bold">
                {wf.article_title || 'Untitled Workflow'}
              </p>
              <p className="font-mono text-xs opacity-75">
                ID: {wf.workflow_id || 'N/A'}
              </p>
              {wf.error && (
                <p className="mt-2 rounded-base border-2 border-border bg-red-200 px-3 py-1.5 text-xs font-bold text-black">
                  {wf.error}
                </p>
              )}
            </div>
            <Badge
              variant={wf.status === 'completed' ? 'default' : 'neutral'}
              className="uppercase"
            >
              {wf.status || 'unknown'}
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
