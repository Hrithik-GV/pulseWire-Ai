import { AlertTriangle, CheckCircle, ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getSafeExternalUrl, getStatusBadgeClass } from '@/lib/newsroom'

export function ArticlesTab({
  articles,
  isLoading,
  isPublishing,
  onPublish,
}) {
  if (isLoading && articles.length === 0) {
    return (
      <div className="space-y-6">
        {[1, 2].map((item) => (
          <Skeleton key={item} className="h-72 w-full" />
        ))}
      </div>
    )
  }

  if (articles.length === 0) {
    return (
      <Empty className="bg-secondary-background">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CheckCircle />
          </EmptyMedia>
          <EmptyTitle className="text-base font-black uppercase">
            No Articles Waiting For Review
          </EmptyTitle>
          <EmptyDescription>
            Completed agent workflows generate article drafts and social posts
            here for human approval before publishing.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="space-y-6">
      {articles.map((art, idx) => {
        const publishingCurrent = isPublishing(art.workflow_id)
        const notes = Array.isArray(art.verification_notes)
          ? art.verification_notes
          : []
        const sourceUrls = Array.isArray(art.source_urls)
          ? art.source_urls.map(getSafeExternalUrl).filter(Boolean)
          : []

        return (
          <Card
            key={art.workflow_id || idx}
            className="bg-secondary-background"
          >
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="neutral"
                      className={`gap-1.5 ${getStatusBadgeClass(art.verification_status)}`}
                    >
                      <AlertTriangle size={14} />
                      {art.verification_status || 'Pending Verification'}
                    </Badge>
                    {art.published && (
                      <Badge className="bg-[var(--chart-4)] text-black">
                        Approved &amp; Live
                      </Badge>
                    )}
                  </div>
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
                  disabled={
                    art.published || publishingCurrent || !art.workflow_id
                  }
                  className="shrink-0"
                >
                  {publishingCurrent && <Spinner />}
                  {art.published
                    ? 'Published ✓'
                    : publishingCurrent
                      ? 'Publishing...'
                      : 'Approve & Publish'}
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <Tabs defaultValue="social">
                <TabsList className="h-auto w-full flex-wrap justify-start">
                  <TabsTrigger value="social">Social Drafts</TabsTrigger>
                  <TabsTrigger value="article">Full Article</TabsTrigger>
                  <TabsTrigger value="notes">
                    Fact-Check Notes ({notes.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="social" className="mt-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-base border-2 border-border bg-background p-4">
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

                    <div className="rounded-base border-2 border-border bg-background p-4">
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
                </TabsContent>

                <TabsContent value="article" className="mt-4 space-y-4">
                  <div className="rounded-base border-2 border-border bg-background p-4">
                    <ScrollArea className="max-h-64 pr-3">
                      <p className="text-sm leading-relaxed whitespace-pre-line">
                        {art.article_body || 'No full article body generated.'}
                      </p>
                    </ScrollArea>
                  </div>

                  {sourceUrls.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black uppercase">
                        Sources:
                      </span>
                      {sourceUrls.map((url) => (
                        <a
                          key={url}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-base border-2 border-border bg-background px-2.5 py-1 text-xs font-bold shadow-shadow transition-transform hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
                        >
                          <ExternalLink size={12} />
                          {new URL(url).hostname}
                        </a>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="notes" className="mt-4">
                  <div className="rounded-base border-2 border-border bg-background p-4">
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
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
