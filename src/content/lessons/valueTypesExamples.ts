import type { CodeExample } from '../../types/lesson'

export const valueTypesExamples: readonly CodeExample[] = [
  {
    title: 'Integer assignment',
    code: `using System;

int original = 10;
int copy = original;
copy = 20;
Console.WriteLine($"{original}, {copy}");`,
    explanation: 'Assign one int variable to another, then change the second variable.',
    expectedOutput: '10, 20',
    reasoning: 'The assignment copies 10. Storing 20 in copy leaves original untouched.',
    followUps: ['What happens when an int is passed to a method without ref?'],
  },
  {
    title: 'Class reference assignment',
    code: `using System;

var first = new Counter { Value = 10 };
var second = first;
second.Value = 20;
Console.WriteLine($"{first.Value}, {second.Value}");

class Counter
{
    public int Value { get; set; }
}`,
    explanation: 'Assign a class variable to another variable, then mutate the instance.',
    expectedOutput: '20, 20',
    reasoning: 'Both variables hold references to the same Counter. Writing its Value through second changes the instance that first also refers to.',
    followUps: ['What would assigning second = new Counter() do to first?'],
  },
  {
    title: 'Struct copying',
    code: `using System;

var original = new Counter { Value = 10 };
var copy = original;
copy.Value = 20;
Console.WriteLine($"{original.Value}, {copy.Value}");

struct Counter
{
    public int Value { get; set; }
}`,
    explanation: 'Repeat the assignment with a struct. This intentionally mutable struct makes the copy easy to observe.',
    expectedOutput: '10, 20',
    reasoning: 'Each variable has its own Counter value. The Value field in the copy can change independently.',
    followUps: ['If the struct contains a List field, does assignment make a second list? Why?'],
  },
  {
    title: 'Object mutation through a method',
    code: `using System;

var counter = new Counter { Value = 10 };
Increment(counter);
Console.WriteLine(counter.Value);

static void Increment(Counter target) => target.Value++;

class Counter
{
    public int Value { get; set; }
}`,
    explanation: 'Pass a Counter to a method and change the instance through the parameter.',
    expectedOutput: '11',
    reasoning: 'The method receives a copy of the reference. Both references lead to the same Counter.',
    followUps: ['How would the output change if Counter were a struct?'],
  },
  {
    title: 'Reassigning a method parameter',
    code: `using System;

var counter = new Counter { Value = 10 };
Replace(counter);
Console.WriteLine(counter.Value);

static void Replace(Counter target)
{
    target = new Counter { Value = 99 };
}

class Counter
{
    public int Value { get; set; }
}`,
    explanation: 'Assign a new instance to a by-value parameter.',
    expectedOutput: '10',
    reasoning: 'Only the parameter receives the new reference. The caller’s variable still refers to its original instance.',
    followUps: ['How could you make the replacement explicit without using ref?'],
  },
  {
    title: 'Using ref',
    code: `using System;

var counter = new Counter { Value = 10 };
Replace(ref counter);
Console.WriteLine(counter.Value);

static void Replace(ref Counter target)
{
    target = new Counter { Value = 99 };
}

class Counter
{
    public int Value { get; set; }
}`,
    explanation: 'Declare the parameter with ref and pass the caller’s variable using ref.',
    expectedOutput: '99',
    reasoning: 'The parameter aliases the caller’s variable. Assigning a new reference to the parameter writes the caller’s variable.',
    followUps: ['How do ref, out, and in differ in what the caller and callee can do?'],
  },
  {
    title: 'String immutability',
    code: `using System;

string original = "draft";
string label = original;
label += " approved";
Console.WriteLine(original);
Console.WriteLine(label);`,
    explanation: 'Copy a string reference and concatenate text through one variable.',
    expectedOutput: 'draft\ndraft approved',
    reasoning: 'String concatenation produces the combined text, and the assignment stores its reference in label. The original string’s contents stay the same.',
    followUps: ['Why can string == return true for two different instances?'],
  },
  {
    title: 'Boxing and unboxing',
    code: `using System;

int quantity = 7;
object boxed = quantity;
quantity = 9;
int extracted = (int)boxed;
Console.WriteLine($"{quantity}, {extracted}");`,
    explanation: 'Convert an int to object, change the original variable, and extract the boxed value.',
    expectedOutput: '9, 7',
    reasoning: 'Boxing copies 7 into an object. Unboxing checks the boxed type and extracts that value. Changing quantity never updates the box.',
    followUps: ['Why does (long)boxed fail even though an int can be converted to long?'],
  },
]
