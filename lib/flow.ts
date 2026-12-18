import { type Item } from './catalog'

const examples: Record<string, string> = {
  'Load Balancing': 'Send request>Route to healthy pod>Read or update order',
  HTTP: 'Send conditional GET>Forward validators',
  HTTPS: 'Negotiate TLS>Proxy request',
  'HTTP/2': 'Write streams>Interleave frames>Decode frames',
  'TCP vs UDP': 'Write data>Transmit packets>Deliver payload',
  DNS: 'Request lookup>Find TLD>Find authority>Request record',
  'REST vs gRPC vs GraphQL': 'Submit query>Request stock>Fetch units',
  WebSockets: 'Send message>Persist event>Dispatch event>Deliver frame',
  'Long Polling': 'Open poll>Check cursor',
  'Server-Sent Events (SSE)': 'Send event>Flush data',
  CDN: 'Request object>Fetch on miss>Revalidate object',
  'API Gateway': 'Submit request>Forward identity>Read order',
  Replication: 'Commit change>Stream WAL>Replay changes',
  Sharding: 'Resolve tenant>Route by tenant>Lookup key',
  'Consistent Hashing': 'Compute hash>Find successor>Route key',
  'Consumer Groups': 'List partitions>Assign partition>Save next offset',
  Kafka: 'Publish record>Replicate entry>Fetch from offset',
  'Cache-Aside': 'Get value>Fetch row>Store with TTL',
  'Cache Stampede': 'Join one load>Read on miss>Share result',
  'Transactional Outbox': 'Persist event>Read pending row>Publish event>Deliver message',
  'Two-Phase Commit (2PC)': 'Request prepare>Collect votes>Announce decision',
  Idempotency: 'Submit request>Execute once>Save outcome',
  Raft: 'Propose entry>Send entries>Collect acks>Advance state',
  'Rate Limiting': 'Identify tenant>Refill and debit>Forward if allowed',
}
export function messagesFor(l: Item, mode: string, paths: string[][]) {
  const list =
    'scope' in l
      ? mode === 'Initial'
        ? l.startActions
        : mode === 'Read path'
          ? l.readActions
          : l.scaledActions
      : examples[l.title]
  return list ? list.split('~').map((s) => s.split('>')) : paths.map((row) => row.slice(1))
}
