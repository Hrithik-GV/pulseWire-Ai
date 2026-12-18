import { Send } from 'lucide-react'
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
import { formatTimestamp, getStatusBadgeClass } from '@/lib/newsroom'

export function PublishLogsTab({ logs, isLoading }) {
  if (isLoading && logs.length === 0) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-20 w-full" />
        ))}
      </div>
    )
  }

  if (logs.length === 0) {
    return (
      <Empty className="bg-secondary-background">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Send />
          </EmptyMedia>
          <EmptyTitle className="text-base font-black uppercase">
            No Published Posts Yet
          </EmptyTitle>
          <EmptyDescription>
            Approve a generated article in &ldquo;Articles &amp; Publish&rdquo;
            to dispatch updates to Telegram and Discord.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="space-y-4">
      {logs.map((log, idx) => {
        const tgStatus = log.telegram?.status || 'N/A'
        const discordStatus = log.discord?.status || 'N/A'
        const channelNotes = [
          log.telegram?.reason || log.telegram?.error
            ? `Telegram: ${log.telegram?.reason || log.telegram?.error}`
            : null,
          log.discord?.reason || log.discord?.error
            ? `Discord: ${log.discord?.reason || log.discord?.error}`
            : null,
        ].filter(Boolean)

        return (
          <Card
            key={
              log.workflow_id && log.published_at
                ? `${log.workflow_id}-${log.published_at}`
                : idx
            }
            className="bg-secondary-background"
          >
            <CardContent className="space-y-2 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-bold">
                    {log.headline || 'Untitled Article'}
                  </p>
                  <p className="mt-1 font-mono text-xs opacity-75">
                    {formatTimestamp(log.published_at)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant="neutral"
                    className={`uppercase ${getStatusBadgeClass(tgStatus)}`}
                  >
                    Telegram: {tgStatus}
                  </Badge>
                  <Badge
                    variant="neutral"
                    className={`uppercase ${getStatusBadgeClass(discordStatus)}`}
                  >
                    Discord: {discordStatus}
                  </Badge>
                </div>
              </div>

              {channelNotes.length > 0 && (
                <p className="rounded-base border-2 border-border bg-background px-3 py-1.5 text-xs font-medium">
                  {channelNotes.join(' | ')}
                </p>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
