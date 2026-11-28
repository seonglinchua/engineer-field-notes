import type { LearningPath } from '../../types/curriculum'

export const roadmap = {
  id: 'senior-engineer-16-weeks',
  title: '16-week interview roadmap',
  weeks: [
    { number: 1, title: 'OOP and C# Fundamentals', subjectIds: ['programming', 'oop'] },
    { number: 2, title: 'Advanced C# and Collections', subjectIds: ['advanced-csharp', 'data-structures'] },
    { number: 3, title: 'Async, Concurrency and .NET Runtime', subjectIds: ['async-concurrency', 'dotnet-runtime', 'os-networking'] },
    { number: 4, title: 'ASP.NET Core', subjectIds: ['aspnet-core', 'api-engineering', 'frontend'] },
    { number: 5, title: 'SQL and Database Design', subjectIds: ['relational-design', 'sql', 'data-access'] },
    { number: 6, title: 'Transactions and SQL Performance', subjectIds: ['transactions', 'database-performance', 'sql'] },
    { number: 7, title: 'SOLID, Patterns and Architecture', subjectIds: ['solid-patterns', 'application-architecture', 'domain-driven-design'] },
    { number: 8, title: 'Testing and API Security', subjectIds: ['testing', 'api-engineering', 'application-security'] },
    { number: 9, title: 'Algorithms and Data Structures', subjectIds: ['algorithms', 'data-structures'] },
    { number: 10, title: 'System Design', subjectIds: ['system-design', 'application-architecture'] },
    { number: 11, title: 'Distributed Systems and Messaging', subjectIds: ['distributed-systems', 'enterprise-integration'] },
    { number: 12, title: 'Performance and Reliability', subjectIds: ['performance-engineering', 'observability', 'dotnet-runtime'] },
    { number: 13, title: 'DevOps, Docker and Cloud', subjectIds: ['git-workflows', 'ci-cd', 'docker-cloud'] },
    { number: 14, title: 'Financial and Enterprise Scenarios', subjectIds: ['business-analysis', 'transactions', 'domain-driven-design', 'enterprise-integration'] },
    { number: 15, title: 'Mock Interviews and Weak Areas', subjectIds: ['technical-leadership', 'algorithms', 'system-design'] },
    { number: 16, title: 'Final Interview Preparation', subjectIds: ['technical-leadership', 'system-design', 'ai-engineering'] },
  ],
} satisfies LearningPath
