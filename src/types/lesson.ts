import type { DifficultyLevel, EngineeringSubject } from './curriculum'

export interface CodeExample {
  language?: 'C#' | 'Text'
  title: string
  code: string
  explanation: string
  expectedOutput: string
  reasoning: string
  followUps: readonly string[]
}

export type TechnicalDiagram = {
  title: string
  description: string
} & (
  | { kind?: 'flow' | 'timeline'; rows: readonly string[] }
  | { kind: 'comparison'; panels: readonly { label: string; detail: string }[] }
  | { kind: 'illustration'; asset: string; alt: string; width: number; height: number }
)

export interface InterviewQuestion {
  level: 'Foundational' | 'Intermediate' | 'Senior'
  question: string
  answer: readonly string[]
}

export interface PracticalExercise {
  language?: 'C#' | 'Text'
  code: string
  prompts: readonly string[]
  solution: readonly string[]
}

export interface KnowledgeCheck {
  id: string
  question: string
  options: readonly [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
  explanation: string
  objectiveId: string
}

export interface LearningResource {
  title: string
  url: string
}

export type LessonSection =
  | { kind: 'introduction' | 'explanation' | 'enterprise'; paragraphs: readonly string[] }
  | { kind: 'diagrams'; diagrams: readonly TechnicalDiagram[] }
  | { kind: 'examples'; examples: readonly CodeExample[] }
  | { kind: 'mistakes'; items: readonly { claim: string; correction: string }[] }
  | { kind: 'interview'; questions: readonly InterviewQuestion[] }
  | { kind: 'exercise'; exercise: PracticalExercise }
  | { kind: 'checks'; checks: readonly KnowledgeCheck[] }
  | { kind: 'takeaways'; items: readonly string[] }
  | { kind: 'reading'; resources: readonly LearningResource[] }

export interface Lesson {
  id: string
  subjectId: EngineeringSubject['id']
  title: string
  summary: string
  difficulty: DifficultyLevel
  durationMinutes: { min: number; max: number }
  prerequisites: readonly string[]
  prerequisiteSubjectIds: readonly EngineeringSubject['id'][]
  objectives: readonly { id: string; statement: string }[]
  sections: readonly LessonSection[]
  version: number
  status: 'draft' | 'published'
}
