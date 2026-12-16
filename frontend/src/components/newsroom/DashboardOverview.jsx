import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function DashboardOverview({
  newsCount,
  workflowsCount,
  articlesCount,
  logsCount,
}) {
  const stats = [
    {
      label: 'Collected News',
      value: newsCount,
      badge: 'RSS Items',
      badgeVariant: 'neutral',
    },
    {
      label: 'Workflow Runs',
      value: workflowsCount,
      badge: 'Agent Executions',
      badgeVariant: 'neutral',
    },
    {
      label: 'Generated Articles',
      value: articlesCount,
      badge: 'Ready for Review',
      badgeVariant: 'neutral',
    },
    {
      label: 'Published Posts',
      value: logsCount,
      badge: 'Dispatched',
      badgeVariant: 'default',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardHeader className="pb-2">
            <CardDescription className="font-bold uppercase">
              {stat.label}
            </CardDescription>
            <CardTitle className="text-4xl font-black">{stat.value}</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={stat.badgeVariant}>{stat.badge}</Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
