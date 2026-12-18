import {
  ArrowRight,
  CheckCircle,
  Cpu,
  Newspaper,
  RefreshCw,
  Send,
} from 'lucide-react'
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
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress'
import { getStatusBadgeClass } from '@/lib/newsroom'

export function DashboardOverview({
  news,
  workflows,
  articles,
  logs,
  onSelectTab,
}) {
  const processedNewsCount = news.filter(
    (item) => item.status && item.status !== 'collected',
  ).length
  const completedWorkflowsCount = workflows.filter(
    (wf) => wf.status === 'completed',
  ).length
  const publishedArticlesCount = articles.filter((art) => art.published).length

  const toPercent = (count, total) =>
    total > 0 ? Math.round((count / total) * 100) : 0

  const stats = [
    {
      label: 'Collected News',
      value: news.length,
      badge: 'RSS Items',
      cardBg: 'bg-blue-100',
      accent: 'bg-[var(--chart-1)] text-black',
      icon: Newspaper,
      targetTab: 'news',
    },
    {
      label: 'Workflow Runs',
      value: workflows.length,
      badge: 'Agent Executions',
      cardBg: 'bg-yellow-100',
      accent: 'bg-[var(--chart-3)] text-black',
      icon: RefreshCw,
      targetTab: 'workflows',
    },
    {
      label: 'Generated Articles',
      value: articles.length,
      badge: 'Ready for Review',
      cardBg: 'bg-violet-100',
      accent: 'bg-[var(--chart-5)] text-black',
      icon: CheckCircle,
      targetTab: 'articles',
    },
    {
      label: 'Published Posts',
      value: logs.length,
      badge: 'Dispatched',
      cardBg: 'bg-emerald-100',
      accent: 'bg-[var(--chart-4)] text-black',
      icon: Send,
      targetTab: 'logs',
    },
  ]

  const recentWorkflows = workflows.slice(0, 4)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className={stat.cardBg}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardDescription className="font-bold uppercase">
                    {stat.label}
                  </CardDescription>
                  <span
                    className={`inline-flex size-8 items-center justify-center rounded-base border-2 border-border ${stat.accent}`}
                  >
                    <Icon size={16} />
                  </span>
                </div>
                <CardTitle className="text-4xl font-black tabular-nums">
                  {stat.value}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-2">
                <Badge variant="neutral">{stat.badge}</Badge>
                <Button
                  type="button"
                  size="xs"
                  variant="neutral"
                  onClick={() => onSelectTab?.(stat.targetTab)}
                  aria-label={`Open ${stat.label}`}
                >
                  View
                  <ArrowRight size={13} />
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="bg-secondary-background">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg font-black uppercase">
                Pipeline Throughput
              </CardTitle>
              <Badge>
                <Cpu size={12} />
                5-Agent Flow
              </Badge>
            </div>
            <CardDescription>
              Live conversion across collection, agent verification, and
              distribution.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Progress value={toPercent(processedNewsCount, news.length)}>
              <ProgressLabel>News Processed</ProgressLabel>
              <ProgressValue>
                {() => `${processedNewsCount}/${news.length}`}
              </ProgressValue>
            </Progress>

            <Progress
              value={toPercent(completedWorkflowsCount, workflows.length)}
            >
              <ProgressLabel>Workflows Completed</ProgressLabel>
              <ProgressValue>
                {() => `${completedWorkflowsCount}/${workflows.length}`}
              </ProgressValue>
            </Progress>

            <Progress
              value={toPercent(publishedArticlesCount, articles.length)}
            >
              <ProgressLabel>Articles Published</ProgressLabel>
              <ProgressValue>
                {() => `${publishedArticlesCount}/${articles.length}`}
              </ProgressValue>
            </Progress>
          </CardContent>
        </Card>

        <Card className="bg-secondary-background">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg font-black uppercase">
                Recent Agent Runs
              </CardTitle>
              <Button
                type="button"
                size="xs"
                variant="neutral"
                onClick={() => onSelectTab?.('workflows')}
              >
                All Runs
              </Button>
            </div>
            <CardDescription>
              Latest newsroom pipeline triggers and execution states.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentWorkflows.length === 0 ? (
              <p className="rounded-base border-2 border-dashed border-border bg-background p-4 text-sm font-medium">
                No runs recorded yet. Click &ldquo;Run AI Newsroom&rdquo; to
                start the 5-agent pipeline.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentWorkflows.map((wf, idx) => (
                  <div
                    key={wf.workflow_id || idx}
                    className="flex items-center justify-between gap-3 rounded-base border-2 border-border bg-background px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {wf.article_title || 'Untitled Workflow'}
                      </p>
                      <p className="truncate font-mono text-[11px] opacity-70">
                        {wf.workflow_id}
                      </p>
                    </div>
                    <Badge
                      variant="neutral"
                      className={`uppercase ${getStatusBadgeClass(wf.status)}`}
                    >
                      {wf.status || 'unknown'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
