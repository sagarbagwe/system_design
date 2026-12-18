export const evidence: Record<string, string> = {
  tao: 'Meta’s 2013 TAO article describes representing its graph with objects and associations, backed by storage and caching layers. It gives context for follow lookups. The fanout threshold and feed assembly in this exercise are design choices.',
  memscale:
    'The NSDI 2013 paper describes Facebook’s use of Memcached to serve a large social workload. The lesson to take from that deployment is to plan for the load a cache miss transfers to storage. The memory estimate here belongs to our exercise.',
  oca: 'Netflix’s Open Connect overview describes embedded appliances at internet service providers and peering at interconnection sites. This supports placing popular bytes near viewers. The entitlement API and traffic estimates here are illustrative.',
  zap: 'Dropbox’s 2014 engineering post describes streaming file content between clients through its servers, overlapping transfer stages. Our versioned-manifest exercise assumes a simpler publication boundary. Ask how early bytes could be staged without exposing an uncommitted file.',
  gfs: 'The original Google File System paper focuses on fault tolerance and high aggregate throughput on commodity hardware. It is background on distributed storage. The Drive-like API and sharing model in this case are a proposed design.',
  gtrace:
    'The Dapper paper describes sampling and instrumenting a small set of common libraries at Google. For a Java or Go service, consider instrumenting shared HTTP, database and messaging clients before individual business methods.',
  geo: 'The H3 documentation explains how Uber’s geospatial indexing system maps coordinates to cells and finds neighbors. A nearest-cell lookup is only candidate generation. This exercise adds ETA ranking and an independent transactional assignment.',
  rate: 'Stripe’s engineering post describes token buckets that replenish over time. It also distinguishes request rate from concurrency. The numerical limits here are exercise assumptions.',
  idem: 'Stripe documents version-specific retry behavior. In API v1 a repeated key can return a saved failure, including a 500, once endpoint execution has begun. Check the provider contract before assuming every retry makes a fresh attempt.',
  dynamo:
    'Amazon’s Dynamo paper describes consistent hashing, versioning and quorum-like coordination. Its sloppy quorum permits alternate owners during outages, so fixed-replica intersection arithmetic needs care. This paper describes Dynamo, a separate design from the current DynamoDB API.',
  raft: 'The Raft paper separates leader election, log replication and safety. A current-term commit can make preceding entries safe. A new leader cannot infer commitment for an old-term entry by counting its copies alone.',
  rag: 'The original RAG paper combines a generative model with retrieved non-parametric memory. The tenant ACL checks, hybrid retrieval and citation validation here are additional application design decisions.',
  agent:
    'Anthropic distinguishes predefined workflows from agents whose next actions are chosen dynamically. The durable approval and recovery protocol in this exercise is a proposed way to constrain those choices.',
  slo: 'Google’s SRE book distinguishes the indicator, the objective and the agreement. Choose what counts as an eligible event before calculating any budget.',
}
