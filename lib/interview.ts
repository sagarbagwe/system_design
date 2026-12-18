import { type Item, type Scenario } from './catalog'
export type Stage = { title: string; start: number; end: number; ask: string; say: string; hint: string }
export function script(c: Scenario): Stage[] {
  const prompts = [
    [
      'Clarify the problem',
      'What would you like to know before drawing anything?',
      c.clarify,
      'Ask about the users, operations, workload and acceptable failures.',
    ],
    [
      'Functional requirements',
      'What will we build in this interview?',
      'I’ll use this scope. ' + c.scope,
      'Name the essential actions and explicitly defer a feature.',
    ],
    [
      'Quality targets',
      'Which guarantees matter most?',
      'I’ll propose these targets for us to validate. ' + c.need,
      'Pick a percentile, a failure model and a correctness invariant.',
    ],
    [
      'Estimate capacity',
      'How much traffic or storage should we plan for?',
      c.volume,
      'State assumptions first. Divide a daily count by 86,400 and account for bursts.',
    ],
    [
      'Core entities',
      'What information must survive a process restart?',
      'The main concepts are ' +
        c.entities +
        '. I’ll separate durable domain records from state that can be rebuilt.',
      'Identify stable identities before choosing a database.',
    ],
    [
      'API contracts',
      'What does a client send and what comes back?',
      'I’ll sketch the client contract and name each operation.\n' + c.api,
      'Specify an operation, key inputs and the success or conflict response.',
    ],
    [
      'Schema and access',
      'Which fields and access paths drive the data model?',
      'I’d start with this logical schema.\n' +
        c.schema.split(' / ').join('\n') +
        '\nI’ll index for the access paths we just defined and decide which updates must commit together.',
      'Show keys, ownership, and the fields needed to resolve a retry.',
    ],
    [
      'Initial architecture',
      'What is the smallest design that can work?',
      'I’ll start with these components. ' +
        c.initial
          .split('~')
          .map((p) => p.replaceAll('>', ' → '))
          .join('. ') +
        '. I want to trace a complete operation before introducing more infrastructure.',
      'Start with a client, a service and the least storage needed.',
    ],
    [
      'Trace the request',
      'Walk me through a request end to end.',
      c.flow,
      'Follow one concrete request through validation, storage and response.',
    ],
    [
      'Locate the bottleneck',
      'Which assumption breaks first at peak load?',
      c.issue,
      'Find the shared resource facing the highest read or write amplification.',
    ],
    [
      'Scale the design',
      'How would you change the design as traffic grows?',
      'I’d separate these paths.\n' +
        c.scaled.replaceAll('>', ' → ').replaceAll('~', '\n') +
        '\nFor lookups and decisions I’d use ' +
        c.read.replaceAll('>', ' → ').replaceAll('~', ' and ') +
        '. ' +
        c.dive.split('. ')[0] +
        '.',
      'Name what is partitioned, what stays authoritative and where you buffer work.',
    ],
    [
      'Technical deep dive',
      c.askDeep,
      c.dive,
      'Choose one algorithm and explain its invariant, state and cost.',
    ],
    [
      'Failures and recovery',
      c.askFault,
      c.failure,
      'Distinguish a failed operation from a lost reply. Restore state safely.',
    ],
    [
      'Trade-offs',
      c.askChoice,
      c.trade,
      'Compare two designs against the same latency, correctness and cost targets.',
    ],
    [
      'Close the interview',
      'Give me the decision and the biggest remaining risk.',
      c.close,
      'Recap the core flow, the limiting resource, your design decision and what to measure.',
    ],
  ]
  const marks = [0, 3, 5, 8, 11, 13, 16, 19, 22, 26, 29, 33, 37, 41, 43, 45]
  return prompts.map(([title, ask, say, hint], i) => ({
    title,
    ask,
    say,
    hint,
    start: marks[i],
    end: marks[i + 1],
  }))
}
export function oral(l: Item) {
  if ('scope' in l)
    return {
      short: l.close,
      long: [l.scope, l.volume, l.flow, l.issue, l.dive, l.failure, l.trade].join('\n\n'),
    }
  const basic = 'analogy' in l
  const short = l.simple + ' ' + l.why + ' ' + (basic ? l.use : l.how)
  const takeaway: Record<string, string> = {
    Networking:
      'I’d trace one call through the network and separate connection time, time waiting for the upstream service and bytes transferred. That tells me whether this change actually fixes the delay.',
    Databases:
      'I’d test two concurrent requests against the same records, then repeat with a slow or interrupted commit. The expected final state matters as much as the latency number.',
    Caching:
      'I’d benchmark both steady traffic and an empty cache, measuring origin calls and the age of returned data. A high hit ratio alone would miss a costly failure on a small number of popular keys.',
    'Distributed Systems':
      'I’d make the fault model explicit. During a failure, which requests may wait or return an error? After recovery, I’d check the history of completed requests against the guarantee I promised.',
    'Messaging & Events':
      'I’d trace one event ID from its producer to the final side effect. Then I’d stop the consumer after it changes state but before acknowledgment, restart it and check what a repeated delivery does.',
    'Infrastructure & Security':
      'I’d verify the boundary with a concrete failure test and decide what the caller should see. I would also name the metric that tells the on-call engineer whether the service is still meeting its objective.',
  }
  const test =
    takeaway[l.group] ??
    'I would write one test for the normal collaboration and another at the failure boundary. Then I would introduce a second implementation to check which callers actually need to change.'
  const long = [
    l.simple + ' ' + l.why,
    (basic ? 'A useful mental model is this. ' + l.analogy + ' ' : '') + l.how,
    (basic ? l.example + ' ' : '') + l.use + ' ' + l.cost,
    (basic ? l.mistake + ' ' : '') + l.question + ' ' + l.answer,
    test,
  ].join('\n\n')
  return { short, long }
}
export const rubrics = [
  [
    'Scope and assumptions',
    'I asked clarifying questions, bounded the problem and agreed on measurable targets.',
    'Diving into components before agreeing on the use case.',
  ],
  [
    'Estimates and bottlenecks',
    'I showed units, peak assumptions and how the numbers influence capacity.',
    'Giving unexplained numbers or ignoring skew.',
  ],
  [
    'Contracts and data',
    'I identified keys, ownership, constraints and retry semantics.',
    'Omitting the data model or returning success before the required commit.',
  ],
  [
    'Architecture and scale',
    'I traced an initial request and linked each new component to a measured pressure.',
    'Listing technologies without explaining their roles.',
  ],
  [
    'Recovery and correctness',
    'I handled timeouts, partial failure and a violated invariant with a recovery plan.',
    'Assuming every retry is safe or every replica current.',
  ],
  [
    'Communication and trade-offs',
    'I compared realistic alternatives against the same goals and closed with risks.',
    'Claiming one design always wins or leaving no time to summarize.',
  ],
]
