import type { Lesson } from '../../types/lesson'
import { valueTypesExamples } from './valueTypesExamples'

const microsoft = 'https://learn.microsoft.com/en-us/dotnet'

export const valueTypesLesson = {
  id: 'value-types-vs-reference-types',
  subjectId: 'programming',
  title: 'Value Types vs Reference Types in C#',
  summary: 'Predict what C# copies, what stays shared, and what a method can change. Then use those rules to debug a transaction-processing bug.',
  difficulty: 'Foundational',
  durationMinutes: { min: 45, max: 60 },
  prerequisites: ['Read basic C# declarations, assignments, and method calls.', 'Recognize a type declaration and object initializer.'],
  prerequisiteSubjectIds: [],
  objectives: [
    { id: 'copying', statement: 'Predict what ordinary assignment copies for values and references, including structs with reference fields.' },
    { id: 'parameters', statement: 'Trace object mutation, parameter reassignment, and ref writes through a method call.' },
    { id: 'immutable', statement: 'Explain string immutability and design a safer transaction snapshot.' },
    { id: 'boxing', statement: 'Predict boxing, valid unboxing, and the result of a mismatched unboxing cast.' },
    { id: 'storage', statement: 'Distinguish language copy rules from storage and explain when a managed object can be collected.' },
  ],
  version: 1,
  status: 'published',
  sections: [
    { kind: 'introduction', paragraphs: [
      'Start with two questions. What does this variable hold? When the variable is assigned or passed to a method, what gets copied?',
      'An int holds its numeric value. A class variable holds a reference, or null. Copying the reference lets two variables reach the same object. That distinction explains why a helper might unexpectedly change a transaction that another stage still needs.',
    ] },
    { kind: 'explanation', paragraphs: [
      'Values and references. Built-in integers, enums, and structs are value types. Ordinary assignment copies the value. Classes, arrays, delegates, and strings are reference types. Ordinary assignment copies the reference. If two variables refer to the same mutable object, either can observe a change made through the other.',
      'Structs and classes. A struct copy copies each field’s value. If a field contains a reference, the copy receives that same reference. A struct containing a list therefore has independently stored fields but can still share the list. A class can represent stable identity and shared state. A small readonly struct can suit a value with no meaningful identity of its own. Design for semantics first, then measure allocation and copying costs.',
      'Method calls. By default C# passes arguments by value. For an int or struct that means a value copy. For a class argument it means a reference copy. Changing a shared object through that copied reference is visible to the caller. Assigning a new reference to the local parameter leaves the caller’s variable alone. A ref parameter aliases the caller’s storage, so assigning to it changes the caller’s variable. This applies to ref parameters of value types too.',
      'Strings. A string is an immutable reference type. An operation such as concatenation produces a result string. Reassigning the variable changes which string it refers to. It leaves the original string’s characters intact. String equality compares text content, so equal text alone tells you nothing about object identity.',
      'Boxing and unboxing. Converting a non-nullable value type such as int to object or an implemented interface boxes a copy of its value in an object. Unboxing checks the runtime boxed type and extracts the value. A boxed int must be unboxed as int before converting it to long. A null reference unboxed to a non-nullable value type throws NullReferenceException. Nullable struct boxing has special rules: an empty nullable boxes to null, while one containing a value boxes that underlying value.',
      'Storage. C# assignment rules describe observable behavior. They do not prescribe a physical memory location for every local or object. A value type can be stored inline in a class instance or array, copied into a boxed object, or kept in a register or stack slot by the runtime. A reference itself can reside in a local, register, object field, or array element. Managed objects normally occupy the managed heap. Use the runtime and workload when making allocation claims.',
      'Lifetime. The garbage collector traces reachability from roots such as live references in threads and static fields. An object with no path from a root is eligible for collection, even if another unreachable object references it. Eligibility does not specify when reclamation occurs. A local going out of lexical scope does not itself trigger collection. Release resources that need deterministic cleanup through Dispose and using.',
    ] },
    { kind: 'diagrams', diagrams: [
      {
        kind: 'illustration',
        title: 'What gets copied?',
        asset: 'lesson-visuals/copying-values-and-references.svg',
        alt: 'Value copying leaves 10 in both a and b. Reference copying leaves first and second pointing to the same Counter A.',
        description: 'The boxes show logical variables and an object. Their placement does not represent stack, register, or heap locations.',
        width: 560,
        height: 230,
      },
      { title: 'Value copying', rows: ['a holds 10', 'b = a → b holds 10', 'b = 20 → a holds 10, b holds 20'],
        description: 'Assignment copies the integer. Each variable can then change independently.' },
      { title: 'Reference copying', rows: ['first → Counter A', 'second = first', 'first → Counter A ← second'],
        description: 'Assignment copies the reference, so both variables refer to one instance.' },
      { title: 'Object mutation', rows: ['first → Counter A (Value 10) ← second', 'second.Value = 20', 'first → Counter A (Value 20) ← second'],
        description: 'Both aliases observe the updated Value because the instance itself changed.' },
      { title: 'Parameter passing', rows: ['By value: caller → A ← parameter', 'Reassign parameter → B; caller still → A', 'By ref: parameter aliases caller’s variable', 'Reassign ref parameter → caller now refers to B'],
        description: 'Reassigning a by-value parameter changes its local copy. Reassigning a ref parameter writes to the caller’s variable.' },
    ] },
    { kind: 'examples', examples: valueTypesExamples },
    { kind: 'enterprise', paragraphs: [
      'A transaction enters validation with a requested amount of 100 USD. A fee stage keeps the same mutable transaction object and sets Amount to 98. If the audit stage then reads its previously saved reference, it observes 98. The original request amount has disappeared from that in-memory model even though nobody explicitly changed the audit variable.',
      'Give each stage a clear contract. Keep an immutable snapshot for the request, such as a sealed record with a transaction ID, a decimal amount, and a string currency code. Have calculation return a separate immutable result with requested amount, fee, and net amount. Pass the original snapshot to audit and the result to posting. If a record contains a mutable list or object, a with expression copies that reference. Use immutable nested data or copy it at the boundary.',
      'Immutable snapshots protect their own contents from accidental edits. Shared stores and multi-step workflows still need concurrency controls. Financial correctness also depends on explicit currency and rounding rules, authorization, idempotency, and atomic ledger updates. Choose transaction boundaries and reconciliation rules independently of the in-memory type design.',
    ] },
    { kind: 'mistakes', items: [
      { claim: 'All value types live on the stack.', correction: 'A struct can live inline inside a managed object or array. Boxing places a copy inside a managed object. Copy behavior comes from the type, independent of placement.' },
      { claim: 'All reference types live on the heap.', correction: 'Separate the object from the variable that contains its reference. Managed objects normally reside on the managed heap. The reference can reside in several locations, and observable semantics do not require a fixed physical placement.' },
      { claim: 'Passing an object automatically passes it by reference.', correction: 'An ordinary parameter receives a copy of the reference. A ref parameter aliases the caller’s variable.' },
      { claim: 'Strings are value types because they behave immutably.', correction: 'System.String is a class. Its reference is copied on assignment, and the instance cannot be mutated through ordinary string operations.' },
      { claim: 'Structs are always faster than classes.', correction: 'Large value copies and boxing can cost time or allocate memory. Allocation, indirection, data layout, and usage patterns all affect performance. Benchmark a representative workload.' },
    ] },
    { kind: 'interview', questions: [
      { level: 'Foundational', question: 'What changes when you assign a struct variable versus a class variable?', answer: ['Struct: assignment copies its value, including the value of each field.', 'Class: assignment copies a reference. Mutating the shared instance is visible through other aliases.', 'A struct with a reference field can still share the object stored in that field.'] },
      { level: 'Foundational', question: 'How can a string be immutable and still be a reference type?', answer: ['The variable stores a reference to a System.String instance.', 'Concatenating and reassigning stores a reference to the result. The original text stays the same.'] },
      { level: 'Intermediate', question: 'A method mutates a customer object and then assigns its parameter a new customer. What does the caller observe?', answer: ['The caller observes the mutation on the original object.', 'The reassignment only affects the by-value parameter. With ref the reassignment would update the caller’s variable too.', 'A return value often makes intentional replacement easier to see at the call site.'] },
      { level: 'Intermediate', question: 'What happens when a boxed int is cast directly to long?', answer: ['The cast attempts to unbox a long. The object contains an int, so it throws InvalidCastException.', 'Unbox to int first and then apply the numeric conversion. In hot code, consider a typed generic API to avoid repeated boxing.'] },
      { level: 'Senior', question: 'Audit and posting disagree about a payment amount after a fee calculation. How would you diagnose and redesign the workflow?', answer: ['Trace transaction IDs and ownership across stages. Reproduce the mismatch with a test that preserves the input and asserts both amounts.', 'Pass an immutable request and return a separate result with requested amount, fee, and net amount. Review nested fields for mutable aliases.', 'Balance snapshot allocation and mapping costs against audit clarity. Preserve rounding rules, idempotency, transactional ledger writes, and reconciliation. Immutability alone cannot enforce those guarantees.'] },
    ] },
    { kind: 'exercise', exercise: {
      code: `using System;

var request = new Payment { Amount = 100m };
var auditSnapshot = request;
ApplyFee(request);
Console.WriteLine($"Audit: {auditSnapshot.Amount}");
Console.WriteLine($"Posting: {request.Amount}");

static void ApplyFee(Payment payment)
{
    payment.Amount -= 2m;
    payment = new Payment { Amount = 0m };
}

class Payment
{
    public decimal Amount { get; set; }
}`,
      prompts: ['Predict both output lines.', 'Identify the operation that makes the audit value unexpected.', 'Explain why the reassignment to a zero-amount payment is invisible to the caller.', 'Suggest a model that preserves both the request and the posting amount.'],
      solution: ['The output is Audit: 98 followed by Posting: 98.', 'The audit variable copied the request reference, and the parameter copied it again. Subtracting the fee changed the shared object.', 'The last assignment only replaced the local parameter’s reference.', 'Use an immutable payment request and a fee calculation returning a separate result. Audit the original amount and post the calculated net amount.'],
    } },
    { kind: 'checks', checks: [
      { id: 'struct-field', question: 'A struct containing a List field is assigned to another variable. What does the List field in the copy hold?', options: ['An empty list', 'A reference to the same list', 'A deep clone', 'A boxed struct'], correctIndex: 1,
        explanation: 'The field value is itself a reference. Copying the struct copies that reference.', objectiveId: 'copying' },
      { id: 'ref-replace', question: 'Which parameter lets a method directly replace the caller’s Counter variable?', options: ['Counter item', 'in Counter item', 'object item', 'ref Counter item'], correctIndex: 3,
        explanation: 'A ref parameter aliases the caller’s variable. An ordinary parameter holds its own copy of the reference.', objectiveId: 'parameters' },
      { id: 'strings', question: 'If b = a for two string variables, what does b += "!" change?', options: ['Only the reference in b', 'Both variables', 'The original string’s characters', 'The type of b'], correctIndex: 0,
        explanation: 'Concatenation produces a result string and assignment stores its reference in b.', objectiveId: 'immutable' },
      { id: 'boxed-int', question: 'Given object n = 4, which expression extracts the value and converts it to long?', options: ['(long)n', '(long)(short)n', '(long)(int)n', '(long)(double)n'], correctIndex: 2,
        explanation: 'The object contains a boxed int. Unbox to int before converting to long.', objectiveId: 'boxing' },
      { id: 'array-storage', question: 'Where are the ordinary int elements of a managed int[] stored?', options: ['One boxed object per element', 'Inline within the array object', 'Always in the calling thread’s stack', 'In a separate reference object per element'], correctIndex: 1,
        explanation: 'An int array stores its values inline. Value semantics do not require stack storage.', objectiveId: 'storage' },
    ] },
    { kind: 'takeaways', items: [
      'Ordinary assignment and parameter passing copy the value held by the variable, which can itself be a reference.',
      'Mutation changes an instance. Reassignment changes a variable. A ref parameter lets a method reassign the caller’s variable.',
      'A struct copy can share nested references. Strings share safely at the character level because their contents are immutable.',
      'Boxing copies a value into an object. Unbox to the matching type before a numeric conversion.',
      'Use type semantics to predict program behavior and runtime evidence to reason about storage and performance.',
    ] },
    { kind: 'reading', resources: [
      { title: 'Microsoft Learn — The C# type system', url: microsoft + '/csharp/fundamentals/types/' },
      { title: 'Microsoft Learn — Method parameters', url: microsoft + '/csharp/language-reference/keywords/method-parameters' },
      { title: 'Microsoft Learn — Built-in reference types', url: microsoft + '/csharp/language-reference/builtin-types/reference-types' },
      { title: 'Microsoft Learn — Boxing and unboxing', url: microsoft + '/csharp/programming-guide/types/boxing-and-unboxing' },
      { title: 'Microsoft Learn — Garbage collection fundamentals', url: microsoft + '/standard/garbage-collection/fundamentals' },
    ] },
  ],
} satisfies Lesson
