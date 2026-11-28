import type { SubjectPrerequisite } from '../types/curriculum'

export function hasPrerequisiteCycle(
  graph: ReadonlyMap<string, readonly SubjectPrerequisite[]>,
): boolean {
  const visiting = new Set<string>()
  const validated = new Set<string>()

  function visit(id: string): boolean {
    if (visiting.has(id)) return true
    if (validated.has(id)) return false

    visiting.add(id)
    if ((graph.get(id) ?? []).some(visit)) return true
    visiting.delete(id)
    validated.add(id)
    return false
  }

  return [...graph.keys()].some(visit)
}
