import { ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { getSafeExternalUrl, stripHtmlTags } from '@/lib/newsroom'

export function NewsFeedTab({ news, isLoading }) {
  if (isLoading && news.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center font-medium">
          Loading collected news articles...
        </CardContent>
      </Card>
    )
  }

  if (news.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center font-medium">
          No news articles collected yet. Click &ldquo;Fetch Latest News&rdquo;
          to pull RSS feeds.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {news.map((item, idx) => {
        const safeLink = getSafeExternalUrl(item.link)
        const cleanSummary = stripHtmlTags(item.summary)

        return (
          <Card key={item.link || `${item.source}-${idx}`}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{item.source || 'Unknown Source'}</Badge>
                    {item.status && (
                      <Badge variant="neutral">{item.status}</Badge>
                    )}
                  </div>
                  <CardTitle className="text-xl font-bold">
                    {item.title || 'Untitled Article'}
                  </CardTitle>
                </div>
                {safeLink && (
                  <a
                    href={safeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-secondary-background shadow-shadow transition-transform hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
                    aria-label="Open original source"
                  >
                    <ExternalLink size={18} />
                  </a>
                )}
              </div>
            </CardHeader>
            {cleanSummary && (
              <CardContent>
                <p className="text-sm leading-relaxed">{cleanSummary}</p>
              </CardContent>
            )}
          </Card>
        )
      })}
    </div>
  )
}
