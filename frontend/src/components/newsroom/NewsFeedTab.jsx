import { useMemo, useState } from 'react'
import { ExternalLink, Newspaper, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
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
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  getSafeExternalUrl,
  getStatusBadgeClass,
  stripHtmlTags,
} from '@/lib/newsroom'

export function NewsFeedTab({ news, isLoading }) {
  const [query, setQuery] = useState('')
  const [selectedSource, setSelectedSource] = useState('ALL')

  const sources = useMemo(() => {
    const unique = new Set(
      news.map((item) => item.source).filter((s) => typeof s === 'string' && s),
    )
    return ['ALL', ...Array.from(unique)]
  }, [news])

  const filteredNews = useMemo(() => {
    const q = query.trim().toLowerCase()
    return news.filter((item) => {
      const matchesSource =
        selectedSource === 'ALL' || item.source === selectedSource
      if (!matchesSource) return false
      if (!q) return true
      const title = (item.title || '').toLowerCase()
      const summary = stripHtmlTags(item.summary).toLowerCase()
      return title.includes(q) || summary.includes(q)
    })
  }, [news, query, selectedSource])

  if (isLoading && news.length === 0) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-36 w-full" />
        ))}
      </div>
    )
  }

  if (news.length === 0) {
    return (
      <Empty className="bg-secondary-background">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Newspaper />
          </EmptyMedia>
          <EmptyTitle className="text-base font-black uppercase">
            No News Articles Yet
          </EmptyTitle>
          <EmptyDescription>
            Click &ldquo;Fetch Latest News&rdquo; above to pull stories from
            configured RSS feeds.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 opacity-60"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headlines or summaries..."
            aria-label="Search collected news"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sources.map((source) => (
            <Button
              key={source}
              type="button"
              size="xs"
              variant={selectedSource === source ? 'default' : 'neutral'}
              onClick={() => setSelectedSource(source)}
            >
              {source === 'ALL' ? `All (${news.length})` : source}
            </Button>
          ))}
        </div>
      </div>

      {filteredNews.length === 0 ? (
        <Empty className="bg-secondary-background">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Search />
            </EmptyMedia>
            <EmptyTitle className="text-base font-black uppercase">
              No Matching Stories
            </EmptyTitle>
            <EmptyDescription>
              Try clearing the search query or switching the source filter.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="space-y-4">
          {filteredNews.map((item, idx) => {
            const safeLink = getSafeExternalUrl(item.link)
            const cleanSummary = stripHtmlTags(item.summary)

            return (
              <Card
                key={item.link || `${item.source}-${idx}`}
                className="bg-secondary-background"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{item.source || 'Unknown Source'}</Badge>
                        {item.status && (
                          <Badge
                            variant="neutral"
                            className={`uppercase ${getStatusBadgeClass(item.status)}`}
                          >
                            {item.status}
                          </Badge>
                        )}
                        {item.published && (
                          <span className="font-mono text-xs opacity-70">
                            {item.published}
                          </span>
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
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-background shadow-shadow transition-transform hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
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
      )}
    </div>
  )
}
