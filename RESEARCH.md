# DesignLab research notes

Reviewed 18 December 2026. All 105 links in the catalog returned readable text or PDF content during this build. Availability can change. Some projects move their documentation, and vendor behavior can vary by version or configuration. The raw RabbitMQ source links go to the maintainers’ Markdown because the public documentation host returned a browser challenge to the automated check.

The lessons, diagrams, scripts, practice prompts and code were written for this project. Each item links its own references. The links support the mechanisms and examples. The 30 practice designs are hypothetical, including ones inspired by a recognizable product. Their targets and workloads are explicit practice assumptions. No internal company designs, proprietary interview guides, interview scoring policies, or live performance measurements are claimed.

## Decisions that needed careful checking

| Question | Evidence and teaching choice |
| --- | --- |
| What does a successful commit protect? | PostgreSQL documents statement snapshots, serialization retries and asynchronous standby lag. Exercises separate the transaction boundary from replication policy. |
| What can a quorum prove? | Dynamo allows alternate owners during failure. The overlap calculation assumes fixed replica sets. Raft adds elections and a commitment rule for current-term entries. |
| What can a retry repeat? | Stripe documents API-specific idempotency behavior and duplicate webhook delivery. A timeout leaves the external effect unresolved until it can be reconciled. |
| When is a job finished? | RabbitMQ distinguishes publisher confirms from consumer acknowledgments. SQS visibility can expire. Kafka explains the need to coordinate offsets with an external sink. The exercises define the effect that must be durable before acknowledgment. |
| Does storage determine freshness? | S3 documents strong consistency for ordinary object operations. A CDN or application may still serve a cached version. DynamoDB global secondary indexes have different read guarantees from base tables. |
| How do production examples inform the exercises? | Meta’s TAO article informs graph lookups. Netflix Open Connect illustrates edge distribution. Dropbox describes overlapped transfer. The respective exercises introduce their own timeline, entitlement and commit policies. |
| What should be measured in AI applications? | The RAG paper motivates retrieval as external memory. Anthropic distinguishes workflows and agents. Authorization, approval binding, cost limits and evaluation are proposed application controls. |
| How are scale estimates interpreted? | A day is 86,400 seconds and storage uses decimal KB, MB, GB and TB. Estimates are rounded. Multipliers are scenario assumptions. Validate headroom against skew, replication, indexes, retries and overhead before provisioning. |

## Reference index

- [MDN · Overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview) · HTTP, HTTPS, REST vs gRPC vs GraphQL, Authentication vs Authorization and 1 more
- [IETF · TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html) · HTTPS
- [IETF · HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html) · HTTP/2, REST vs gRPC vs GraphQL
- [IETF · TCP](https://www.rfc-editor.org/rfc/rfc9293.html) · HTTP/2, TCP vs UDP
- [IETF · UDP usage](https://www.rfc-editor.org/rfc/rfc8085.html) · TCP vs UDP
- [Cloudflare · DNS](https://www.cloudflare.com/learning/dns/what-is-dns/) · DNS
- [gRPC · Core concepts](https://grpc.io/docs/what-is-grpc/core-concepts/) · REST vs gRPC vs GraphQL
- [GraphQL · Queries](https://graphql.org/learn/queries/) · REST vs gRPC vs GraphQL
- [MDN · WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) · WebSockets, Chat Messaging System, Real-Time Collaborative Editor
- [IETF · Long polling and streaming](https://www.rfc-editor.org/rfc/rfc6202.html) · Long Polling
- [MDN · Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) · Server-Sent Events (SSE), Feature Flag Service
- [Cloudflare · Reverse proxy](https://www.cloudflare.com/learning/cdn/glossary/reverse-proxy/) · Forward and Reverse Proxies
- [AWS · API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html) · API Gateway, API Gateway Design
- [Google SRE · Load balancing in the datacenter](https://sre.google/sre-book/load-balancing-datacenter/) · Load Balancing
- [NGINX · Load balancing](https://nginx.org/en/docs/http/load_balancing.html) · Load Balancing, Forward and Reverse Proxies
- [Cloudflare · CDN](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/) · CDN, Photo Sharing System, Video Streaming System, Subscription Streaming Platform
- [IETF · HTTP caching](https://www.rfc-editor.org/rfc/rfc9111.html) · HTTP, CDN, Object Storage, URL Shortener and 1 more
- [Microsoft · Data store models](https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/data-store-overview) · SQL vs NoSQL
- [PostgreSQL · Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html) · SQL vs NoSQL, ACID Properties, Transactions, Transactional Outbox and 1 more
- [PostgreSQL · Index types](https://www.postgresql.org/docs/current/indexes-types.html) · Database Indexes, URL Shortener, Search Autocomplete
- [PostgreSQL · B-tree implementation](https://www.postgresql.org/docs/current/btree.html) · Database Indexes, B-Tree vs LSM Tree
- [Google · LevelDB implementation](https://github.com/google/leveldb/blob/main/doc/impl.md) · B-Tree vs LSM Tree, Distributed Key-Value Store
- [PostgreSQL · Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) · ACID Properties, Isolation Levels, Optimistic vs Pessimistic Locking, Digital Wallet and 2 more
- [PostgreSQL · Explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html) · Optimistic vs Pessimistic Locking, Ride Booking System, Distributed Job Scheduler, Digital Wallet and 5 more
- [PostgreSQL · Warm standby](https://www.postgresql.org/docs/current/warm-standby.html) · Replication, Read Replicas, Disaster Recovery
- [PostgreSQL · Partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html) · Partitioning
- [PgBouncer · Pooling features](https://www.pgbouncer.org/features.html) · Database Connection Pooling
- [PostgreSQL · Two-phase transactions](https://www.postgresql.org/docs/current/two-phase.html) · Distributed Transactions, Two-Phase Commit (2PC), Digital Wallet
- [AWS · Saga orchestration](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-orchestration.html) · Distributed Transactions, Saga Pattern, Event-Driven Microservices, Ticket Booking System and 3 more
- [Microsoft · Sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding) · Sharding, Partitioning, Hot Keys, Inventory Management System and 1 more
- [Amazon · Dynamo paper](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) · BASE Properties, Eventual Consistency, Quorum, Consistent Hashing and 1 more
- [AWS Builders’ Library · Caching challenges](https://aws.amazon.com/builders-library/caching-challenges-and-strategies/) · Redis vs Memcached, Cache-Aside, Write-Back Caching, Write-Around Caching and 6 more
- [Microsoft · Cache-aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) · Cache-Aside, Write-Around Caching, Cache Invalidation, URL Shortener
- [Redis · Eviction](https://redis.io/docs/latest/develop/reference/eviction/) · Redis vs Memcached, Cache Eviction Policies, Distributed Cache, LRU Cache
- [Redis · EXPIRE](https://redis.io/docs/latest/commands/expire/) · Cache Invalidation, Time to Live (TTL)
- [Memcached · Overview](https://docs.memcached.org/) · Redis vs Memcached
- [Redis · Cluster specification](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/) · Redis vs Memcached, Hot Keys, Distributed Caching, Rate Limiter
- [AWS · Caching strategies](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html) · Write-Through
- [Hazelcast · Map store](https://docs.hazelcast.com/hazelcast/5.5/mapstore/implement-a-mapstore) · Write-Back Caching
- [Brewer · CAP twelve years later](https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/) · CAP Theorem, PACELC Theorem
- [Daniel Abadi · PACELC](https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf) · PACELC Theorem
- [Jepsen · Consistency models](https://jepsen.io/consistency) · BASE Properties, Consistency Models, Eventual Consistency
- [Ongaro & Ousterhout · Raft paper](https://raft.github.io/raft.pdf) · Leader Election, Consensus, Raft, Distributed Message Queue and 1 more
- [Google SRE · Distributed consensus](https://sre.google/sre-book/managing-critical-state/) · Two-Phase Commit (2PC), CAP Theorem, Consistency Models, Quorum and 4 more
- [Kleppmann · Fencing tokens](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html) · Leader Election, Distributed Locks, Split-Brain Problems, Distributed Job Scheduler
- [Stripe · Idempotent requests](https://docs.stripe.com/api/idempotent_requests) · Transactions, Idempotency, Retry Mechanisms, Chat Messaging System and 8 more
- [AWS Builders’ Library · Timeouts and retries](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) · WebSockets, Cache Stampede, Retry Mechanisms, Notification System and 3 more
- [Google SRE · Handling overload](https://sre.google/sre-book/handling-overload/) · Horizontal vs Vertical Scaling, Backpressure, Message Queues, Rate Limiting and 1 more
- [Google SRE · Cascading failures](https://sre.google/sre-book/addressing-cascading-failures/) · Fault Tolerance, Single Points of Failure, Backpressure, Kubernetes
- [Microsoft · Circuit breaker](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) · Circuit Breaker Pattern, Bulkhead Pattern
- [Microsoft · Bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead) · Bulkhead Pattern, Webhook Delivery System
- [Apache Kafka · Design](https://kafka.apache.org/41/design/design/) · Kafka, Consumer Groups, Delivery Guarantees, Message Ordering and 2 more
- [Apache Kafka · Introduction](https://kafka.apache.org/41/getting-started/introduction/) · Kafka, Publish/Subscribe, Consumer Groups
- [RabbitMQ · Acknowledgements and confirms](https://raw.githubusercontent.com/rabbitmq/rabbitmq-website/main/docs/confirms.md) · RabbitMQ, Dead-Letter Queues, Delivery Guarantees, Distributed Message Queue
- [RabbitMQ · Queues](https://raw.githubusercontent.com/rabbitmq/rabbitmq-website/main/docs/queues.md) · RabbitMQ, Message Queues, Message Ordering
- [RabbitMQ · Dead lettering](https://raw.githubusercontent.com/rabbitmq/rabbitmq-website/main/docs/dlx.md) · Dead-Letter Queues
- [AWS · SQS standard queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html) · Amazon SQS and SNS, Message Queues, Serverless Architecture, AWS Lambda and 2 more
- [AWS · SNS fanout](https://docs.aws.amazon.com/sns/latest/dg/welcome.html) · Amazon SQS and SNS, Publish/Subscribe, Event-Driven Microservices, Notification System
- [AWS · Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) · Saga Pattern, Write-Through, Cache Invalidation, Idempotency and 15 more
- [Microsoft · Event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing) · Event Sourcing
- [Microsoft · CQRS](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs) · CQRS, News Feed
- [Docker · Containers and images](https://docs.docker.com/get-started/docker-overview/) · Docker
- [Kubernetes · Components](https://kubernetes.io/docs/concepts/overview/components/) · Horizontal vs Vertical Scaling, Kubernetes
- [AWS · Lambda best practices](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html) · Serverless Architecture, AWS Lambda
- [AWS · DynamoDB core concepts](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html) · SQL vs NoSQL, DynamoDB
- [AWS · S3 overview](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html) · Serverless Architecture, Object Storage, Photo Sharing System, Video Streaming System and 3 more
- [OWASP · Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) · API Gateway, Authentication vs Authorization, OAuth 2.0, JWT and 10 more
- [IETF · OAuth security best practice](https://www.rfc-editor.org/rfc/rfc9700.html) · OAuth 2.0
- [IETF · JWT best current practices](https://www.rfc-editor.org/rfc/rfc8725.html) · JWT
- [Stripe Engineering · Rate limiters](https://stripe.com/blog/rate-limiters) · Rate Limiting, Rate Limiter, API Gateway Design, Rate Limiter Implementation
- [OpenTelemetry · Signals](https://opentelemetry.io/docs/concepts/signals/) · Logging, Metrics, Distributed Tracing, Observability and 2 more
- [Prometheus · Metric types](https://prometheus.io/docs/concepts/metric_types/) · Metrics, Metrics Monitoring System
- [AWS · Disaster recovery](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html) · Replication, Fault Tolerance, High Availability, Single Points of Failure and 1 more
- [Google SRE · Service objectives](https://sre.google/sre-book/service-level-objectives/) · High Availability, Observability, SLI, SLO and SLA, Metrics Monitoring System
- [Stripe · Payment Intents](https://docs.stripe.com/payments/paymentintents/lifecycle) · Payment Processing System, Ticket Booking System, State
- [Stripe · Webhooks](https://docs.stripe.com/webhooks) · Notification System, Payment Processing System, Webhook Delivery System
- [IETF · HTTP Live Streaming](https://www.rfc-editor.org/rfc/rfc8216.html) · Video Streaming System, Subscription Streaming Platform
- [IETF · Robots exclusion protocol](https://www.rfc-editor.org/rfc/rfc9309.html) · Web Crawler
- [AWS · Conditional writes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html) · Cloud File Storage, File Synchronization
- [Uber · H3 indexing](https://h3geo.org/docs/) · Ride Booking System
- [Lewis et al. · Retrieval-augmented generation](https://arxiv.org/abs/2005.11401) · RAG-Based AI Application
- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) · AI Agent Execution Platform, RAG-Based AI Application
- [Yjs · Collaborative editing](https://docs.yjs.dev/) · Real-Time Collaborative Editor
- [OpenFeature · Evaluation](https://openfeature.dev/specification/sections/flag-evaluation/) · Feature Flag Service
- [Oracle · Java objects](https://dev.java/learn/language/oop/classes-objects/) · Object-Oriented Programming, Composition vs Inheritance, UML and Class Diagrams, Parking Lot and 12 more
- [Oracle · Interfaces](https://dev.java/learn/language/oop/interfaces/) · Object-Oriented Programming, SOLID Principles, Composition vs Inheritance, Dependency Injection and 7 more
- [Refactoring.Guru · Pattern catalog](https://refactoring.guru/design-patterns/catalog) · Design Pattern Selection, Elevator System, ATM, Expense Sharing and 16 more
- [Fowler · Dependency injection](https://martinfowler.com/articles/injection.html) · SOLID Principles, Dependency Injection, Repository
- [Fowler · Repository](https://martinfowler.com/eaaCatalog/repository.html) · Library Management System, Repository
- [OMG · UML specification](https://www.omg.org/spec/UML/) · UML and Class Diagrams
- [Robert Martin · Design principles](https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html) · SOLID Principles, Design Pattern Selection
- [Meta Engineering · TAO and the social graph](https://engineering.fb.com/2013/06/25/core-infra/tao-the-power-of-the-graph/) · News Feed
- [USENIX · Scaling Memcache at Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) · Distributed Cache
- [Netflix · Open Connect](https://openconnect.netflix.com/en/) · CDN, Subscription Streaming Platform
- [Google Cloud · Reliability framework](https://cloud.google.com/architecture/framework/reliability) · High Availability, Disaster Recovery
- [Google Research · The Google File System](https://research.google/pubs/the-google-file-system/) · Cloud File Storage
- [Google Research · Dapper](https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/) · Distributed Tracing
- [Kubernetes · Liveness, readiness and startup](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/) · Kubernetes
- [AWS · Read consistency](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html) · DynamoDB
- [AWS · Visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html) · Amazon SQS and SNS, Message Queues, Distributed Message Queue
- [IETF · JSON Web Token](https://www.rfc-editor.org/rfc/rfc7519.html) · JWT
- [Redis · Key expiry](https://redis.io/docs/latest/develop/using-commands/keyspace/) · Time to Live (TTL)
- [AWS · Cloud design patterns](https://aws.amazon.com/architecture/) · Disaster Recovery
- [Dropbox Engineering · Streaming file synchronization](https://dropbox.tech/infrastructure/streaming-file-synchronization) · File Synchronization
- [Elastic · Completion suggester](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-suggesters.html) · Search Autocomplete
