export type DifficultyLevel = 'Foundational' | 'Intermediate' | 'Advanced'
export type InterviewPriority = 'Core' | 'High' | 'Role-dependent'

export interface EngineeringDomain {
  readonly id: string
  readonly letter: string
  readonly title: string
}

export interface LearningObjective {
  readonly statement: string
}

export type SubjectPrerequisite = EngineeringSubject['id']

export interface EngineeringSubject {
  readonly id: string
  readonly domainId: EngineeringDomain['id']
  readonly title: string
  readonly description: string
  readonly objectives: readonly LearningObjective[]
  readonly prerequisiteSubjectIds: readonly SubjectPrerequisite[]
  readonly difficulty: DifficultyLevel
  readonly estimatedHours: number
  readonly interviewPriority: InterviewPriority
  readonly roadmapWeeks: readonly number[]
}

export interface StudyWeek {
  readonly number: number
  readonly title: string
  readonly subjectIds: readonly EngineeringSubject['id'][]
}

export interface LearningPath {
  readonly id: string
  readonly title: string
  readonly weeks: readonly StudyWeek[]
}
