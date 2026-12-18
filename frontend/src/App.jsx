import { useCallback, useState } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { SidebarNav } from '@/components/newsroom/SidebarNav'
import { TopActionBar } from '@/components/newsroom/TopActionBar'
import { DashboardOverview } from '@/components/newsroom/DashboardOverview'
import { NewsFeedTab } from '@/components/newsroom/NewsFeedTab'
import { WorkflowsTab } from '@/components/newsroom/WorkflowsTab'
import { ArticlesTab } from '@/components/newsroom/ArticlesTab'
import { PublishLogsTab } from '@/components/newsroom/PublishLogsTab'
import { useNewsroomData } from '@/hooks/useNewsroomData'

function NewsroomDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')

  const handleWorkflowStarted = useCallback(() => {
    setActiveTab('workflows')
  }, [])

  const {
    news,
    workflows,
    articles,
    logs,
    isInitialLoading,
    syncError,
    lastSyncedAt,
    isFetchingNews,
    isRunningWorkflow,
    isPublishing,
    refreshData,
    handleFetchNews,
    handleRunWorkflow,
    handlePublish,
  } = useNewsroomData({ onWorkflowStarted: handleWorkflowStarted })

  const navCounts = {
    news: news.length,
    workflows: workflows.length,
    articles: articles.length,
    logs: logs.length,
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground md:flex-row">
      <SidebarNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        counts={navCounts}
        syncError={syncError}
        lastSyncedAt={lastSyncedAt}
        onRefresh={refreshData}
      />

      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        <TopActionBar
          activeTab={activeTab}
          isFetchingNews={isFetchingNews}
          isRunningWorkflow={isRunningWorkflow}
          syncError={syncError}
          onFetchNews={handleFetchNews}
          onRunWorkflow={handleRunWorkflow}
          onRetrySync={refreshData}
        />

        {activeTab === 'dashboard' && (
          <DashboardOverview
            news={news}
            workflows={workflows}
            articles={articles}
            logs={logs}
            onSelectTab={setActiveTab}
          />
        )}

        {activeTab === 'news' && (
          <NewsFeedTab news={news} isLoading={isInitialLoading} />
        )}

        {activeTab === 'workflows' && (
          <WorkflowsTab workflows={workflows} isLoading={isInitialLoading} />
        )}

        {activeTab === 'articles' && (
          <ArticlesTab
            articles={articles}
            isLoading={isInitialLoading}
            isPublishing={isPublishing}
            onPublish={handlePublish}
          />
        )}

        {activeTab === 'logs' && (
          <PublishLogsTab logs={logs} isLoading={isInitialLoading} />
        )}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <NewsroomDashboard />
    </ErrorBoundary>
  )
}
