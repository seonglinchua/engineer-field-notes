import type { TechnicalDiagram } from '../../types/lesson'

function flow(title: string, rows: readonly string[], description: string): TechnicalDiagram {
  return { kind: 'flow', title, rows, description }
}

function timeline(title: string, rows: readonly string[], description: string): TechnicalDiagram {
  return { kind: 'timeline', title, rows, description }
}

function compare(
  title: string,
  left: readonly [string, string],
  right: readonly [string, string],
  description: string,
): TechnicalDiagram {
  return {
    kind: 'comparison', title, description,
    panels: [left, right].map(([label, detail]) => ({ label, detail })),
  }
}

export const foundationVisuals: Readonly<Record<string, TechnicalDiagram>> = {
  'data-structures': flow('Queue and set working together', [
    'Incoming ID → try adding it to the pending set',
    'New ID → enqueue at the tail',
    'Duplicate ID → leave the queue unchanged',
    'Process the head → remove its ID from the pending set when the work is no longer pending',
  ], 'The queue determines order. The set prevents a second pending copy of the same ID.'),
  algorithms: timeline('Lower bound for 3 in [1, 3, 3, 8]', [
    '[0, 4) → mid 2 has value 3 → keep [0, 2)',
    '[0, 2) → mid 1 has value 3 → keep [0, 1)',
    '[0, 1) → mid 0 has value 1 → keep [1, 1)',
    'The interval is empty → insertion index 1',
  ], 'Equality moves the upper bound, preserving the possibility of an earlier match.'),
  'os-networking': timeline('Where a cold request spends its time', [
    'DNS resolves the hostname',
    'The client connects and negotiates TLS',
    'The client sends the request and waits for the first byte',
    'The client receives the response body',
  ], 'Measure each phase separately. A reused connection can skip some setup steps.'),
  oop: compare('Two ways to vary behavior',
    ['Composition', 'Checkout delegates to an injected tax policy. A different policy can be supplied without changing checkout’s type.'],
    ['Inheritance', 'A subclass specializes a base type and must still satisfy the base type’s observable contract.'],
    'Choose the relationship that matches how callers use the types.'),
  'advanced-csharp': timeline('Deferred query versus source changes', [
    'Source holds 1 and 2',
    'Construct Where(x => x > 1)',
    'Add 3 to the source',
    'Enumerate the query → yields 2 and 3',
  ], 'Constructing the filter does not enumerate the source. Materializing before the change would capture only 2.'),
  'dotnet-runtime': compare('Allocation churn and retention',
    ['Churn', 'Many objects are created and quickly become unreachable. Allocations can be high while the live set stays stable.'],
    ['Retention', 'Objects remain reachable across collections. Inspect a path from a GC root to the retained object.'],
    'Compare allocation rate and surviving objects under a comparable workload.'),
  'async-concurrency': flow('Bounded asynchronous work', [
    'Producer sends work to a bounded queue',
    'A free worker takes one item',
    'The worker awaits I/O before taking another item',
    'A full queue applies backpressure or the chosen overflow policy',
  ], 'Queue capacity limits waiting items. Worker count limits active operations.'),
  'aspnet-core': flow('Request path through the pipeline', [
    'Exception handling wraps downstream work',
    'Authentication establishes the caller',
    'Authorization permits the request or returns a denial',
    'An allowed request reaches the endpoint',
  ], 'A denial short-circuits the downstream handler. Responses unwind through middleware already entered.'),
  'relational-design': flow('A many-to-many relationship with constraints', [
    'Customer has a unique CustomerId',
    'Membership carries CustomerId and PlanId as foreign keys',
    'The pair (CustomerId, PlanId) identifies one membership',
    'Plan has a unique PlanId',
  ], 'The join table allows many memberships on either side while rejecting a repeated pair.'),
  sql: flow('Latest row per customer', [
    'Partition orders by CustomerId',
    'Sort each partition by CreatedAt descending, then OrderId descending',
    'Assign ROW_NUMBER starting at 1 inside each partition',
    'Filter for row number 1 in the outer query',
  ], 'The unique tie-breaker makes the chosen latest row deterministic.'),
  transactions: timeline('Two debits against one budget', [
    'Balance starts at 50; both requests ask to debit 40',
    'The first conditional update succeeds → balance 10',
    'The second conditional update sees insufficient balance → zero rows updated',
  ], 'The check belongs inside the update so the stored balance controls the outcome.'),
  'database-performance': compare('Two access paths for recent orders',
    ['Scan and sort', 'Read many rows, filter by AccountId, then sort the surviving rows.'],
    ['Candidate index', 'Use AccountId as a leading equality key and CreatedAt as the next key to support order.'],
    'Verify the actual plan, logical reads, latency, and write cost before keeping the index.'),
  'data-access': compare('Query shape determines round trips',
    ['Lazy-load each collection', 'Load the parent orders, then issue one query per order to load its lines.'],
    ['Project the result', 'Ask the database for order IDs and line counts in one query.'],
    'Verify query count and payload size for the chosen shape.'),
  'solid-patterns': flow('Separate selection from calculation', [
    'Read the shipping method',
    'Select the matching fee policy',
    'Pass the order data to the policy',
    'Combine the returned fee with the order total',
  ], 'The workflow stays stable while the variable fee policy changes independently.'),
  'application-architecture': flow('Where responsibility changes hands', [
    'Transport maps an HTTP or batch input to the use case',
    'The use case coordinates the operation and transaction',
    'The domain model applies the approval rule',
    'Persistence writes the resulting state',
  ], 'A second entry point can reuse the same approval rule without copying it.'),
  'domain-driven-design': compare('Inside and outside an order aggregate',
    ['Inside the order', 'Quantity, line amount, and order total change together when the invariant requires it.'],
    ['Outside the order', 'Fulfillment can own its lifecycle independently when the business allows separate transitions.'],
    'An aggregate boundary follows consistency needs and transaction ownership.'),
  'system-design': flow('Size an event store', [
    'Estimate events per day and bytes per event',
    'Multiply to find raw bytes per day',
    'Multiply by retention and number of copies',
    'Add overhead and check peak write capacity separately',
  ], 'Separate raw storage, replicated capacity, and peak throughput so each assumption can be challenged.'),
  'distributed-systems': timeline('A retry after the response is lost', [
    'Client sends an operation with a scoped key',
    'Server commits the effect and records the outcome',
    'The response is lost',
    'Retry presents the same key and receives the saved outcome',
  ], 'The effect and durable record need a coordinated write to avoid a gap.'),
  'enterprise-integration': flow('Outbox delivery and deduplication', [
    'Commit business data and the outbox row together',
    'Relay publishes the stable event ID',
    'Consumer checks the ID while applying its side effect',
    'Relay marks the row sent; a crash can still cause a retry',
  ], 'The consumer must handle duplicates because publication and recording dispatch are separate operations.'),
  testing: compare('Choose a test by the failure it can reproduce',
    ['Unit test', 'Exercise a rule such as insufficient balance using deterministic inputs.'],
    ['Integration test', 'Exercise a real dependency contract such as a database constraint or transaction.'],
    'Select the smallest boundary that still reproduces the risk.'),
  'api-engineering': timeline('A conditional update detects a stale client', [
    'Client reads the resource and receives ETag "v3"',
    'Another update changes the resource to "v4"',
    'Client submits the update with If-Match: "v3"',
    'Server rejects the stale precondition without applying the update',
  ], 'Compare the validator at the write boundary to prevent a race with another update.'),
  'application-security': flow('Authorize access to a tenant resource', [
    'Establish authenticated identity',
    'Resolve authorized tenant membership from trusted data',
    'Check the action against the resource’s tenant and permissions',
    'Allow the scoped operation or deny without disclosing resource data',
  ], 'Resource authorization requires both an identity and evidence that the action is allowed.'),
  'performance-engineering': compare('Typical latency and tail latency',
    ['p50 remains stable', 'The median request still finishes in 20 ms under the measured load.'],
    ['p99 and backlog grow', 'The slow end of the distribution worsens while the queue accumulates work.'],
    'Investigate queueing and saturation using request timings, utilization, and dependency traces.'),
  'git-workflows': timeline('Undo B while preserving shared history', [
    'A → B introduces a regression',
    'C follows B and contains changes the team needs',
    'Append a revert of B to the shared branch',
    'Verify behavior after resolving any interaction with C',
  ], 'A revert adds a compensating commit and preserves the shared history.'),
  'ci-cd': flow('Promote a tested artifact', [
    'Build an immutable artifact and record its digest',
    'Run tests against that artifact',
    'Deploy the digest to staging and verify release gates',
    'Promote the same digest to production',
  ], 'Release configuration can differ by environment while the tested artifact stays identical.'),
  'docker-cloud': compare('State before and after replacement',
    ['Container writable layer', 'Files survive normal writes in that container but disappear from the replacement after removal.'],
    ['Durable external storage', 'The replacement can retrieve persisted files through the same controlled storage boundary.'],
    'Choose storage based on required lifetime, access, and recovery behavior.'),
  observability: flow('From reliability target to response', [
    'Define eligible requests and successful outcomes',
    'Set the success objective for a reporting window',
    'Calculate and monitor the error budget',
    'Correlate budget burn with logs, metrics, and traces',
  ], 'A user-visible success definition makes the error budget relevant to real failures.'),
  frontend: timeline('A stale response arrives last', [
    'Request A begins',
    'User starts request B, superseding A',
    'Result B arrives and renders',
    'Result A arrives and is ignored',
  ], 'Match the response to the active request before publishing it to UI state.'),
  'ai-engineering': compare('Two checks for model output',
    ['Schema validation', 'Verify that required fields and types are present.'],
    ['Evidence evaluation', 'Verify that significant claims are grounded in the supplied source and handle uncertainty.'],
    'A structurally valid response can still make unsupported claims.'),
  'business-analysis': flow('Uncover a rule at its boundary', [
    'Identify the actor, start event, and timestamp',
    'Ask what should happen immediately before, at, and after the cutoff',
    'Agree on inclusivity and time zone',
    'Record the outcomes as acceptance examples',
  ], 'Boundary examples expose the implementation choices hidden in “within 30 days.”'),
  'technical-leadership': flow('Explain a technical decision', [
    'State the problem and the constraints',
    'Compare the options and explain your role in the decision',
    'Describe the rollout and how you worked with others',
    'Report the measurable outcome and what remains uncertain',
  ], 'Tie impact to a baseline and distinguish your contribution from the team outcome.'),
}
