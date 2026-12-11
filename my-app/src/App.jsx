import { ErrorBoundary } from '@/components/ErrorBoundary'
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
import { toast } from '@/components/ui/toast'

export default function App() {
  const handleToast = () => {
    toast.add({
      title: 'Toast works',
      description: 'Neobrutalism toast notifications are wired app-wide.',
      type: 'success',
    })
  }

  return (
    <ErrorBoundary>
      <main className="flex min-h-screen items-center justify-center bg-background p-8 text-foreground">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xl">Neobrutalism starter</CardTitle>
              <Badge>Ready</Badge>
            </div>
            <CardDescription>
              Vite, React (JSX), Tailwind v4, and Base UI neobrutalism components.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Progress value={75}>
              <ProgressLabel>Starter setup</ProgressLabel>
              <ProgressValue />
            </Progress>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="button">Primary</Button>
              <Button type="button" variant="neutral" onClick={handleToast}>
                Show toast
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </ErrorBoundary>
  )
}
