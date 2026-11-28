import { createBrowserRouter, createHashRouter, Link } from 'react-router'
import type { RouteObject } from 'react-router'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { DomainPage, LearnPage, RoadmapPage, SubjectPage } from '../features/learning/LearnPage'
import { LessonPage } from '../features/learning/lesson/LessonPage'
import { PracticePage } from '../features/practice/PracticePage'
import { ReviewPage } from '../features/review/ReviewPage'
import { InterviewPage } from '../features/interview/InterviewPage'
import { JournalPage } from '../features/journal/JournalPage'
import { App } from './App'

function NotFoundPage() {
  return (
    <>
      <h1>Page not found</h1>
      <p>This address doesn’t match a section of Engineer Field Notes.</p>
      <Link to="/">Return to Dashboard</Link>
    </>
  )
}

export const routes: RouteObject[] = [
  {
    element: <App />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'learn', element: <LearnPage /> },
      { path: 'learn/domains/:domainId', element: <DomainPage /> },
      { path: 'learn/subjects/:subjectId', element: <SubjectPage /> },
      { path: 'learn/subjects/:subjectId/lessons/:lessonId', element: <LessonPage /> },
      { path: 'learn/roadmap', element: <RoadmapPage /> },
      { path: 'practice', element: <PracticePage /> },
      { path: 'review', element: <ReviewPage /> },
      { path: 'interview', element: <InterviewPage /> },
      { path: 'journal', element: <JournalPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export function createAppRouter() {
  if (import.meta.env.MODE === 'pages') return createHashRouter(routes)
  return createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
}
