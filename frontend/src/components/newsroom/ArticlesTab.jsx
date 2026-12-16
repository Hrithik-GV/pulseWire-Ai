import { AlertTriangle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function ArticlesTab({
  articles,
  isLoading,
  isPublishing,
  onPublish,
}) {
  if (isLoading && articles.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center font-medium">
          Loading generated articles...
        </CardContent>
      </Card>
    )
  }

  if (articles.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center font-medium">
          No generated articles waiting for review.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {articles.map((art, idx) => {
        const publishingCurrent = isPublishing(art.workflow_id)
        const notes = Array.isArray(art.verification_notes)
          ? art.verification_notes
          : []

        return (
          <Card key={art.workflow_id || idx}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <Badge variant="neutral" className="gap-1.5">
                    <AlertTriangle size={14} />
                    {art.verification_status || 'Pending Verification'}
                  </Badge>
                  <CardTitle className="text-2xl font-black">
                    {art.headline || 'Untitled Article'}
                  </CardTitle>
                  {art.summary && (
                    <CardDescription className="text-sm text-foreground">
                      {art.summary}
                    </CardDescription>
                  )}
                </div>

                <Button
                  type="button"
                  variant={art.published ? 'neutral' : 'default'}
                  onClick={() => onPublish(art.workflow_id)}
                  disabled={art.published || publishingCurrent || !art.workflow_id}
                  className="shrink-0"
                >
                  {art.published
                    ? 'Published ✓'
                    : publishingCurrent
                      ? 'Publishing...'
                      : 'Approve & Publish'}
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="rounded-base border-2 border-border bg-secondary-background p-4">
                <p className="mb-2 text-xs font-black tracking-wider uppercase">
                  Fact-Check Notes
                </p>
                {notes.length === 0 ? (
                  <p className="text-sm opacity-75">
                    No fact-check notes recorded.
                  </p>
                ) : (
                  <ul className="list-inside list-disc space-y-1 text-sm">
                    {notes.map((note, noteIndex) => (
                      <li key={noteIndex}>{note}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-base border-2 border-border bg-secondary-background p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-black tracking-wider uppercase">
                      Telegram Draft
                    </span>
                    <Badge variant="neutral">Telegram</Badge>
                  </div>
                  <p className="text-sm whitespace-pre-line">
                    {art.telegram_post || 'No Telegram draft generated.'}
                  </p>
                </div>

                <div className="rounded-base border-2 border-border bg-secondary-background p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-black tracking-wider uppercase">
                      Discord Draft
                    </span>
                    <Badge variant="neutral">Discord</Badge>
                  </div>
                  <p className="text-sm whitespace-pre-line">
                    {art.discord_post || 'No Discord draft generated.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
