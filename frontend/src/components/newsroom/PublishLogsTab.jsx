import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatTimestamp } from '@/lib/newsroom'

export function PublishLogsTab({ logs, isLoading }) {
  if (isLoading && logs.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center font-medium">
          Loading publish history...
        </CardContent>
      </Card>
    )
  }

  if (logs.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center font-medium">
          No articles have been published yet.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {logs.map((log, idx) => (
        <Card
          key={
            log.workflow_id && log.published_at
              ? `${log.workflow_id}-${log.published_at}`
              : idx
          }
        >
          <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
            <div>
              <p className="font-bold">{log.headline || 'Untitled Article'}</p>
              <p className="mt-1 font-mono text-xs opacity-75">
                {formatTimestamp(log.published_at)}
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
      ))}
    </div>
  )
}
