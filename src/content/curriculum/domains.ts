import type { EngineeringDomain } from '../../types/curriculum'

export const domains = [
  { id: 'computer-science', letter: 'A', title: 'Computer Science Fundamentals' },
  { id: 'dotnet', letter: 'B', title: 'C# and .NET Engineering' },
  { id: 'database', letter: 'C', title: 'Database Engineering' },
  { id: 'architecture', letter: 'D', title: 'Software Architecture' },
  { id: 'quality-security', letter: 'E', title: 'Quality and Security' },
  { id: 'delivery-operations', letter: 'F', title: 'Delivery and Operations' },
  { id: 'modern-engineering', letter: 'G', title: 'Modern Engineering' },
  { id: 'senior-practice', letter: 'H', title: 'Senior Engineering Practice' },
] as const satisfies readonly EngineeringDomain[]
