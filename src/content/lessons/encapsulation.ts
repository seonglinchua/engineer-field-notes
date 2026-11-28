import type { Lesson } from '../../types/lesson'

export const encapsulationLesson = {
  id: 'encapsulation-and-invariants',
  subjectId: 'programming',
  title: 'Encapsulation and Invariants in C#',
  summary: 'Protect the rules a C# object must uphold by validating construction and exposing operations that preserve valid state.',
  difficulty: 'Foundational',
  durationMinutes: { min: 35, max: 45 },
  prerequisites: ['Read and write basic C# classes, constructors, properties, and methods.', 'Explain how two variables can refer to the same object.'],
  prerequisiteSubjectIds: [],
  objectives: [
    { id: 'identify', statement: 'State an object invariant and distinguish it from an operation precondition.' },
    { id: 'enforce', statement: 'Design a constructor and mutation API that preserve an invariant on successful and rejected operations.' },
    { id: 'ownership', statement: 'Identify mutable aliases that bypass an API and choose an appropriate ownership boundary.' },
  ],
  version: 1,
  status: 'published',
  sections: [
    { kind: 'introduction', paragraphs: [
      'An invariant is a rule that must hold whenever callers can observe a valid object. For a spending limit, one invariant is that spending stays between zero and the limit. Encapsulation gives the object control over the operations that could break that rule.',
      'A precondition is specific to an operation. A positive charge amount is a precondition of charging. Staying within the limit is an invariant of the resulting object state.',
    ] },
    { kind: 'explanation', paragraphs: [
      'Start by writing the rule as a predicate over state, for example 0 ≤ Spent ≤ Limit. Check every entry point that creates or changes that state. A constructor establishes valid initial values. Public operations validate inputs before committing the state change, so a rejected operation can leave the previous state intact.',
      'Access modifiers restrict who can write a field or property. They cannot define a business rule by themselves. A private setter prevents callers from assigning a property, while a named method such as TryCharge makes the intended operation and its outcome visible at the call site.',
      'Ownership matters when a field holds a mutable object. Returning an IReadOnlyList view of a backing List does not guarantee a snapshot or prevent the original owner from mutating the list. A defensive copy detaches the collection structure. Mutable elements still need their own ownership or copy policy.',
      'Within a single caller, validation before mutation is enough for this example. Concurrent callers can otherwise both pass a check based on the same state. Protect the entire operation at the boundary that owns the shared state. A process-local lock cannot serialize writers in separate service instances.',
    ] },
    { kind: 'diagrams', diagrams: [{
      kind: 'flow',
      title: 'Valid and rejected charge transitions',
      rows: ['Start: Spent = 20, Limit = 50', 'TryCharge(25) → accepted → Spent = 45', 'TryCharge(10) → rejected → Spent = 45'],
      description: 'The successful charge changes the state within the limit. Rejecting the second charge preserves the previously valid state.',
    }] },
    { kind: 'examples', examples: [{
      title: 'Guard a spending limit',
      code: `using System;

var budget = new Budget(50m);
Console.WriteLine(budget.TryCharge(30m));
Console.WriteLine(budget.TryCharge(25m));
Console.WriteLine(budget.Spent);

sealed class Budget
{
    public decimal Limit { get; }
    public decimal Spent { get; private set; }

    public Budget(decimal limit)
    {
        if (limit < 0m)
            throw new ArgumentOutOfRangeException(nameof(limit));

        Limit = limit;
    }

    public bool TryCharge(decimal amount)
    {
        if (amount <= 0m || amount > Limit - Spent)
            return false;

        Spent += amount;
        return true;
    }
}`,
      explanation: 'The constructor establishes a nonnegative limit. TryCharge checks the remaining capacity before changing Spent.',
      expectedOutput: 'True\nFalse\n30',
      reasoning: 'The first charge fits. Only 20 remains, so the second charge leaves Spent at 30.',
      followUps: ['Which tests cover the exact limit, a negative amount, and rejected construction?', 'What would have to change for concurrent calls?'],
    }] },
    { kind: 'enterprise', paragraphs: [
      'Consider a purchase-approval service with a daily spending cap. Its domain object can validate each proposed charge and explain why a charge is rejected. Put the rule behind TryCharge or a richer result type so callers cannot bypass it through independent writes.',
      'If two requests load the same budget concurrently, the persistence boundary still needs concurrency control. For example, an optimistic version check can reject a competing write, allowing the service to reload and reevaluate the charge. Duplicate requests also need an idempotency policy. Encapsulation protects in-memory transitions while those controls protect the workflow across requests.',
    ] },
    { kind: 'mistakes', items: [
      { claim: 'A private setter enforces the rule.', correction: 'It restricts access. The constructor and all internal write paths must also preserve the rule.' },
      { claim: 'An IReadOnlyList is immutable.', correction: 'It limits operations exposed through that interface. The underlying collection or its elements can still change.' },
      { claim: 'Validating each operation prevents concurrent overspending.', correction: 'The check and write must be coordinated across all concurrent writers.' },
    ] },
    { kind: 'interview', questions: [
      { level: 'Foundational', question: 'How does an invariant differ from a precondition?', answer: ['An invariant describes valid object state across public operations.', 'A precondition describes what must be true before a particular operation can succeed.'] },
      { level: 'Intermediate', question: 'How would you stop callers from mutating a cart’s internal list?', answer: ['Keep ownership of the backing list and expose a snapshot when callers need a stable view.', 'If mutable elements are shared, copy them or expose immutable values. Consider the cost of copying large collections.'] },
      { level: 'Senior', question: 'Two replicas approve purchases within the same remaining budget. How would you preserve the cap?', answer: ['Check which boundary owns the authoritative budget and make the check and update atomic there.', 'Use an optimistic version check with revalidation, or a database update that succeeds only when sufficient budget remains.', 'Handle duplicate requests, measure contention, and choose retry behavior that preserves the business outcome.'] },
    ] },
    { kind: 'exercise', exercise: {
      code: `using System;

var stock = new Inventory { Available = 2 };
stock.Available -= 3;
Console.WriteLine(stock.Available);

sealed class Inventory
{
    public int Available { get; set; }
}`,
      prompts: ['Predict the output and state the invariant that is broken.', 'Design a constructor and TryReserve method that preserve the invariant.', 'Describe tests for reserving exactly what is available and for rejecting a reservation that exceeds capacity.'],
      solution: ['The output is -1, which violates the nonnegative availability invariant.', 'Reject a negative starting count. Make Available privately writable and let TryReserve accept only positive quantities at or below Available. Subtract only after validation.', 'Reserving the exact remaining count succeeds and leaves zero. An oversized reservation fails and preserves the previous count. Also cover zero and negative input.'],
    } },
    { kind: 'checks', checks: [
      { id: 'invariant', question: 'Which rule is an invariant for the budget example?', options: ['Every request succeeds', 'Spent stays between zero and Limit', 'Every charge request contains an amount', 'Every caller owns a separate budget'], correctIndex: 1, explanation: 'The invariant constrains observable state throughout the object’s lifetime.', objectiveId: 'identify' },
      { id: 'rejected-charge', question: 'What should TryCharge do when the requested amount exceeds the remaining capacity?', options: ['Subtract it and return false', 'Set Spent to Limit', 'Return false and leave Spent unchanged', 'Increase Limit to fit the charge'], correctIndex: 2, explanation: 'Checking capacity before mutation preserves the previous valid state.', objectiveId: 'enforce' },
      { id: 'snapshot', question: 'What guarantees a snapshot of membership for a List of immutable items?', options: ['Expose it as IReadOnlyList', 'Use a private setter on the original list', 'Return the same list from a method', 'Copy its elements into a new collection owned by the caller'], correctIndex: 3, explanation: 'The new collection has independent membership. Immutable elements can be safely shared.', objectiveId: 'ownership' },
    ] },
    { kind: 'takeaways', items: [
      'Establish invariants at construction and preserve them at every public state transition.',
      'Validate before committing a change and define what happens when an operation is rejected.',
      'Protect ownership of mutable data and coordinate shared writes at the authoritative boundary.',
    ] },
    { kind: 'reading', resources: [
      { title: 'Microsoft Learn — Access modifiers', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/access-modifiers' },
      { title: 'Microsoft Learn — Handling concurrency conflicts in EF Core', url: 'https://learn.microsoft.com/en-us/ef/core/saving/concurrency' },
    ] },
  ],
} satisfies Lesson
