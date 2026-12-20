"use client";

export type DiagramId =
  | "multitenant-isolation"
  | "online-payment-flow"
  | "component-extraction"
  | "event-driven-outbox"
  | "redis-resilience"
  | "timezone-cron-pipeline"
  | "db-index-pool"
  | "strangler-refactor"
  | "openapi-sdk-sync"
  | "multibranch-evolution"
  | "bounded-contexts-booking";

type Props = {
  id: DiagramId;
  caption: string;
  lang: "en" | "my";
};

function ArrowDef({ id }: { id: string }) {
  return (
    <defs>
      <marker
        id={id}
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#0a0a0a" />
      </marker>
    </defs>
  );
}

function MultitenantDiagram() {
  return (
    <svg
      viewBox="0 0 760 280"
      className="w-full h-auto"
      role="img"
      aria-label="Shared-database multi-tenant request isolation flow diagram"
    >
      <ArrowDef id="arrow-mt" />

      <rect
        x="176"
        y="24"
        width="392"
        height="176"
        rx="12"
        fill="#fafaf9"
        stroke="#0a0a0a"
        strokeOpacity="0.22"
        strokeDasharray="4 4"
      />
      <text
        x="192"
        y="46"
        fontSize="10"
        fontFamily="monospace"
        fill="#737373"
        letterSpacing="1.2"
      >
        REQUEST-SCOPED ASYNC CONTEXT (TENANT BOUNDARY)
      </text>

      <rect x="16" y="74" width="126" height="84" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="79" y="102" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        HTTP / Job Edge
      </text>
      <text x="79" y="120" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#737373">
        JWT / Subdomain
      </text>
      <text x="79" y="136" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#737373">
        or Cron Iterator
      </text>

      <line x1="142" y1="116" x2="194" y2="116" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-mt)" />

      <rect x="196" y="74" width="154" height="84" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="273" y="102" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Domain Services
      </text>
      <text x="273" y="120" textAnchor="middle" fontSize="10" fill="#737373">
        Pure business logic
      </text>
      <text x="273" y="136" textAnchor="middle" fontSize="10" fill="#737373">
        Zero manual tenant args
      </text>

      <line x1="350" y1="116" x2="394" y2="116" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-mt)" />

      <rect x="396" y="66" width="156" height="100" rx="10" fill="#0a0a0a" />
      <text x="474" y="96" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fafaf9">
        ORM + Unit of Work
      </text>
      <text x="474" y="114" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#d4d4d4">
        Auto-inject scope
      </text>
      <text x="474" y="130" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#d4d4d4">
        Tx-safe isolation
      </text>
      <text x="474" y="148" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#a3a3a3">
        Fail-closed if missing
      </text>

      <line x1="552" y1="116" x2="602" y2="116" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-mt)" />

      <rect x="604" y="60" width="140" height="112" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="674" y="88" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Shared PostgreSQL
      </text>
      <rect x="620" y="99" width="108" height="16" rx="4" fill="#f5f5f4" stroke="#e5e5e5" />
      <text x="674" y="110" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#525252">
        Tenant A (indexed)
      </text>
      <rect x="620" y="121" width="108" height="16" rx="4" fill="#f5f5f4" stroke="#e5e5e5" />
      <text x="674" y="132" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#525252">
        Tenant B (indexed)
      </text>
      <rect x="620" y="143" width="108" height="16" rx="4" fill="#f5f5f4" stroke="#e5e5e5" />
      <text x="674" y="154" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#525252">
        Tenant N (indexed)
      </text>

      <line x1="474" y1="166" x2="474" y2="220" stroke="#0a0a0a" strokeOpacity="0.4" strokeDasharray="3 3" />
      <rect x="344" y="220" width="260" height="36" rx="8" fill="#ffffff" stroke="#0a0a0a" strokeOpacity="0.3" />
      <text x="474" y="242" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0a0a0a">
        Missing Context → Hard Error (Never Leaks)
      </text>
    </svg>
  );
}

function OnlinePaymentDiagram() {
  return (
    <svg
      viewBox="0 0 760 300"
      className="w-full h-auto"
      role="img"
      aria-label="Online payment gateway orchestration and idempotent webhook settlement diagram"
    >
      <ArrowDef id="arrow-pay" />

      {/* 1. Checkout & Inventory Hold */}
      <rect x="16" y="96" width="136" height="86" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="84" y="124" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Checkout Hold
      </text>
      <text x="84" y="142" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        AWAITING_PAYMENT
      </text>
      <text x="84" y="158" textAnchor="middle" fontSize="9.5" fill="#737373">
        Idempotency Key
      </text>

      {/* Arrow 1 -> 2 */}
      <line x1="152" y1="139" x2="196" y2="139" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-pay)" />

      {/* 2. Payment Gateway Providers */}
      <rect x="198" y="42" width="176" height="194" rx="12" fill="#fafaf9" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="286" y="68" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Payment Gateways
      </text>
      <rect x="218" y="84" width="136" height="34" rx="7" fill="#ffffff" stroke="#d4d4d4" />
      <text x="286" y="105" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0a0a0a">
        QR Payment Rails
      </text>
      <rect x="218" y="128" width="136" height="34" rx="7" fill="#ffffff" stroke="#d4d4d4" />
      <text x="286" y="149" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0a0a0a">
        Mobile Wallets
      </text>
      <rect x="218" y="172" width="136" height="34" rx="7" fill="#ffffff" stroke="#d4d4d4" />
      <text x="286" y="193" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0a0a0a">
        Card / 3DS Flow
      </text>

      {/* Split arrows: Webhook (top) & Deep-link/Poll (bottom) */}
      <path d="M 374 110 L 444 110" fill="none" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-pay)" />
      <text x="409" y="101" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#525252">
        Webhook
      </text>

      <path d="M 374 170 L 444 170" fill="none" stroke="#0a0a0a" strokeOpacity="0.45" strokeDasharray="4 3" markerEnd="url(#arrow-pay)" />
      <text x="409" y="186" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#737373">
        Status Poll
      </text>

      {/* 3. Verification & Idempotent Ledger */}
      <rect x="446" y="80" width="154" height="118" rx="10" fill="#0a0a0a" />
      <text x="523" y="108" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fafaf9">
        Settlement Core
      </text>
      <text x="523" y="128" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Signature Verify
      </text>
      <text x="523" y="146" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Row-Level Lock
      </text>
      <text x="523" y="164" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Idempotent Write
      </text>
      <text x="523" y="182" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#a3a3a3">
        In-Flight Guard
      </text>

      {/* Arrow 3 -> 4 */}
      <line x1="600" y1="139" x2="630" y2="139" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-pay)" />

      {/* 4. Confirmed + Payout Snapshot */}
      <rect x="632" y="92" width="114" height="94" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="689" y="122" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        CONFIRMED
      </text>
      <text x="689" y="142" textAnchor="middle" fontSize="9.5" fill="#737373">
        Immutable Payout
      </text>
      <text x="689" y="158" textAnchor="middle" fontSize="9.5" fill="#737373">
        Snapshot Saved
      </text>

      {/* Bottom Expiry Cron Note */}
      <rect x="424" y="246" width="322" height="36" rx="8" fill="#fafaf9" stroke="#0a0a0a" strokeOpacity="0.25" strokeDasharray="4 4" />
      <text x="585" y="268" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#525252">
        Expiry Job skips active in-flight gateway attempts
      </text>
    </svg>
  );
}

function ComponentExtractionDiagram() {
  return (
    <svg
      viewBox="0 0 760 265"
      className="w-full h-auto"
      role="img"
      aria-label="Monorepo shared UI primitives and product apps dependency diagram"
    >
      <ArrowDef id="arrow-ui" />

      {[
        { x: 36, title: "Guest / Public App", sub: "Domain flows & state" },
        { x: 278, title: "Operations Admin", sub: "Scheduling, POS, CRM" },
        { x: 520, title: "Platform Console", sub: "Payouts, Tenants, RBAC" },
      ].map((app) => (
        <g key={app.title}>
          <rect x={app.x} y="24" width="204" height="68" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
          <text x={app.x + 102} y="52" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
            {app.title}
          </text>
          <text x={app.x + 102} y="71" textAnchor="middle" fontSize="10" fill="#737373">
            {app.sub}
          </text>
          <line x1={app.x + 102} y1="92" x2={app.x + 102} y2="138" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-ui)" />
        </g>
      ))}

      <rect x="36" y="142" width="688" height="98" rx="12" fill="#0a0a0a" />
      <text x="60" y="168" fontSize="10" fontFamily="monospace" fill="#a3a3a3" letterSpacing="1.2">
        SHARED UI PRIMITIVES LAYER (RULE OF THREE · ZERO DOMAIN COUPLING)
      </text>

      {[
        { x: 60, label: "Data Tables" },
        { x: 224, label: "Filter Bars" },
        { x: 388, label: "Form & Drawers" },
        { x: 552, label: "Design Tokens" },
      ].map((box) => (
        <g key={box.label}>
          <rect x={box.x} y="182" width="148" height="38" rx="7" fill="#171717" stroke="#404040" />
          <text x={box.x + 74} y="205" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#fafaf9">
            {box.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function EventDrivenOutboxDiagram() {
  return (
    <svg
      viewBox="0 0 760 275"
      className="w-full h-auto"
      role="img"
      aria-label="Transactional outbox pattern and message broker consumer flow diagram"
    >
      <ArrowDef id="arrow-ev" />

      {/* 1. Core Service + Atomic DB Tx */}
      <rect x="18" y="48" width="194" height="148" rx="12" fill="#fafaf9" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="115" y="74" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Single DB Transaction
      </text>
      <rect x="36" y="90" width="158" height="38" rx="7" fill="#ffffff" stroke="#d4d4d4" />
      <text x="115" y="113" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0a0a0a">
        1. Write Domain Row
      </text>
      <rect x="36" y="140" width="158" height="38" rx="7" fill="#0a0a0a" />
      <text x="115" y="163" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#fafaf9">
        2. Insert Outbox Event
      </text>

      {/* Arrow 1 -> 2 */}
      <line x1="212" y1="159" x2="262" y2="159" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-ev)" />

      {/* 2. Relay / Broker */}
      <rect x="264" y="96" width="170" height="96" rx="10" fill="#0a0a0a" />
      <text x="349" y="128" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fafaf9">
        Message Broker
      </text>
      <text x="349" y="148" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Kafka / RabbitMQ
      </text>
      <text x="349" y="166" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#a3a3a3">
        At-Least-Once Delivery
      </text>

      {/* Fan-out arrows to consumers */}
      <path d="M 434 124 C 470 124, 470 68, 506 68" fill="none" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-ev)" />
      <path d="M 434 144 L 506 144" fill="none" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-ev)" />
      <path d="M 434 164 C 470 164, 470 220, 506 220" fill="none" stroke="#0a0a0a" strokeOpacity="0.45" strokeDasharray="4 3" markerEnd="url(#arrow-ev)" />

      {/* Consumers */}
      <rect x="508" y="42" width="232" height="52" rx="9" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="624" y="65" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Reporting / Analytics Worker
      </text>
      <text x="624" y="81" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Idempotent Consumer (event_id)
      </text>

      <rect x="508" y="118" width="232" height="52" rx="9" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="624" y="141" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Notifications / Inventory Sync
      </text>
      <text x="624" y="157" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Retries with Exponential Backoff
      </text>

      <rect x="508" y="194" width="232" height="52" rx="9" fill="#fafaf9" stroke="#0a0a0a" strokeOpacity="0.35" strokeDasharray="4 3" />
      <text x="624" y="217" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Dead-Letter Queue (DLQ)
      </text>
      <text x="624" y="233" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Alert + Safe Manual Replay
      </text>
    </svg>
  );
}

function RedisResilienceDiagram() {
  return (
    <svg
      viewBox="0 0 760 270"
      className="w-full h-auto"
      role="img"
      aria-label="API rate limiting and cache-aside resilience architecture with Redis"
    >
      <ArrowDef id="arrow-rd" />

      {/* Client */}
      <rect x="16" y="94" width="114" height="72" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="73" y="126" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        API Traffic
      </text>
      <text x="73" y="144" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Public / Auth
      </text>

      <line x1="130" y1="130" x2="174" y2="130" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-rd)" />

      {/* Rate Limiter */}
      <rect x="176" y="84" width="144" height="92" rx="10" fill="#0a0a0a" />
      <text x="248" y="114" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fafaf9">
        Rate Limiter
      </text>
      <text x="248" y="134" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Sliding Window
      </text>
      <text x="248" y="152" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#a3a3a3">
        429 on Burst
      </text>

      <line x1="320" y1="130" x2="366" y2="130" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-rd)" />

      {/* Cache-Aside Layer */}
      <rect x="368" y="84" width="166" height="92" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="451" y="114" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Redis Cache-Aside
      </text>
      <text x="451" y="134" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        TTL + Jitter
      </text>
      <text x="451" y="152" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Singleflight Lock
      </text>

      {/* Cache Miss -> Postgres */}
      <line x1="534" y1="130" x2="588" y2="130" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-rd)" />
      <text x="561" y="120" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#737373">
        Miss
      </text>

      <rect x="590" y="90" width="152" height="80" rx="10" fill="#fafaf9" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="666" y="124" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Primary Database
      </text>
      <text x="666" y="144" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Protected from Spikes
      </text>

      {/* Graceful degradation note */}
      <rect x="176" y="214" width="566" height="36" rx="8" fill="#fafaf9" stroke="#0a0a0a" strokeOpacity="0.25" strokeDasharray="4 4" />
      <text x="459" y="236" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#525252">
        Redis Timeout / Down → Graceful Fallback (Never Crash Checkout or Core Reads)
      </text>
    </svg>
  );
}

function TimezoneCronDiagram() {
  return (
    <svg
      viewBox="0 0 760 270"
      className="w-full h-auto"
      role="img"
      aria-label="Local business date cutoff to UTC storage and distributed cron locking diagram"
    >
      <ArrowDef id="arrow-tz" />

      {/* 1. Local Business Day */}
      <rect x="16" y="76" width="174" height="96" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="103" y="106" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Business Calendar
      </text>
      <text x="103" y="126" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Local Day (UTC+6:30)
      </text>
      <text x="103" y="144" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#525252">
        00:00 Local Cutoff
      </text>

      <line x1="190" y1="124" x2="238" y2="124" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-tz)" />

      {/* 2. Domain Date Boundary */}
      <rect x="240" y="68" width="196" height="112" rx="10" fill="#0a0a0a" />
      <text x="338" y="98" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fafaf9">
        Date Value Object
      </text>
      <text x="338" y="118" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Explicit IANA Zone
      </text>
      <text x="338" y="136" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        17:30 UTC Boundary
      </text>
      <text x="338" y="156" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#a3a3a3">
        No Raw new Date()
      </text>

      <line x1="436" y1="124" x2="484" y2="124" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-tz)" />

      {/* 3. Distributed Cron + Lock */}
      <rect x="486" y="68" width="256" height="112" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="614" y="98" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Idempotent Scheduled Job
      </text>
      <text x="614" y="118" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Distributed Lock (1 Active Node)
      </text>
      <text x="614" y="136" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Cursor / Batch Processing
      </text>
      <text x="614" y="156" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#525252">
        Safe to Re-run on Failure
      </text>

      {/* Bottom note */}
      <rect x="16" y="212" width="726" height="36" rx="8" fill="#fafaf9" stroke="#0a0a0a" strokeOpacity="0.25" strokeDasharray="4 4" />
      <text x="379" y="234" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#525252">
        Store timestamps in UTC · Compute business cutoffs in explicit tenant timezone
      </text>
    </svg>
  );
}

function DbIndexPoolDiagram() {
  return (
    <svg
      viewBox="0 0 760 275"
      className="w-full h-auto"
      role="img"
      aria-label="PostgreSQL connection pooling, composite B-tree index, and keyset pagination diagram"
    >
      <ArrowDef id="arrow-db" />

      {/* App Instances */}
      <rect x="16" y="42" width="138" height="52" rx="9" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="85" y="65" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0a0a0a">
        API Instance 1
      </text>
      <text x="85" y="81" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#737373">
        Keyset Cursor Query
      </text>

      <rect x="16" y="114" width="138" height="52" rx="9" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="85" y="137" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0a0a0a">
        API Instance 2
      </text>
      <text x="85" y="153" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#737373">
        Batched Joins (No N+1)
      </text>

      <rect x="16" y="186" width="138" height="52" rx="9" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="85" y="209" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0a0a0a">
        Worker Nodes
      </text>
      <text x="85" y="225" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#737373">
        Bounded Pool Cap
      </text>

      {/* Arrows to Pooler */}
      <line x1="154" y1="68" x2="218" y2="128" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-db)" />
      <line x1="154" y1="140" x2="218" y2="140" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-db)" />
      <line x1="154" y1="212" x2="218" y2="152" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-db)" />

      {/* Connection Pooler */}
      <rect x="220" y="88" width="154" height="104" rx="10" fill="#0a0a0a" />
      <text x="297" y="118" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fafaf9">
        Connection Pooler
      </text>
      <text x="297" y="138" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Transaction Multiplex
      </text>
      <text x="297" y="156" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#a3a3a3">
        Prevents Pool Exhaust
      </text>
      <text x="297" y="174" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#a3a3a3">
        Statement Timeout
      </text>

      <line x1="374" y1="140" x2="430" y2="140" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-db)" />

      {/* PostgreSQL Engine */}
      <rect x="432" y="54" width="310" height="172" rx="12" fill="#fafaf9" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="587" y="80" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        PostgreSQL Query Engine
      </text>
      <rect x="454" y="96" width="266" height="44" rx="8" fill="#ffffff" stroke="#d4d4d4" />
      <text x="587" y="116" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0a0a0a">
        Composite B-Tree Index
      </text>
      <text x="587" y="131" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#737373">
        (equality_col, sort_col DESC, id)
      </text>
      <rect x="454" y="154" width="266" height="52" rx="8" fill="#ffffff" stroke="#d4d4d4" />
      <text x="587" y="176" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0a0a0a">
        Index-Only Scan · O(log N)
      </text>
      <text x="587" y="193" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#737373">
        Avoids Sequential Scans &amp; Deep OFFSET
      </text>
    </svg>
  );
}

function StranglerRefactorDiagram() {
  return (
    <svg
      viewBox="0 0 760 275"
      className="w-full h-auto"
      role="img"
      aria-label="Strangler fig incremental refactoring architecture diagram"
    >
      <ArrowDef id="arrow-st" />

      {/* Controller Facade */}
      <rect x="18" y="94" width="136" height="86" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="86" y="124" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        HTTP Controller
      </text>
      <text x="86" y="142" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Stable API Contract
      </text>
      <text x="86" y="158" textAnchor="middle" fontSize="9.5" fill="#737373">
        Zero Breaking Changes
      </text>

      {/* Split arrows */}
      <path d="M 154 122 C 194 122, 194 74, 232 74" fill="none" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-st)" />
      <path d="M 154 152 C 194 152, 194 202, 232 202" fill="none" stroke="#0a0a0a" strokeOpacity="0.45" strokeDasharray="4 3" markerEnd="url(#arrow-st)" />

      {/* New Clean Slice */}
      <rect x="234" y="30" width="236" height="106" rx="12" fill="#0a0a0a" />
      <text x="352" y="56" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fafaf9">
        New Extracted Slice
      </text>
      <text x="352" y="76" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Focused Use Cases
      </text>
      <text x="352" y="94" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Pure Domain Policies / VOs
      </text>
      <text x="352" y="112" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#a3a3a3">
        Fast Unit Tests (Zero Mocks)
      </text>

      {/* Legacy Monolith Service */}
      <rect x="234" y="158" width="236" height="86" rx="12" fill="#fafaf9" stroke="#0a0a0a" strokeOpacity="0.35" strokeDasharray="4 3" />
      <text x="352" y="186" textAnchor="middle" fontSize="11" fontWeight="600" fill="#525252">
        Legacy Service (Shrinking)
      </text>
      <text x="352" y="206" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Thin Delegators + Untouched Paths
      </text>
      <text x="352" y="224" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#737373">
        Retired Slice by Slice
      </text>

      {/* Side Effects & Persistence */}
      <line x1="470" y1="74" x2="530" y2="74" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-st)" />
      <line x1="470" y1="108" x2="530" y2="174" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-st)" />
      <line x1="470" y1="202" x2="530" y2="202" stroke="#0a0a0a" strokeOpacity="0.45" strokeDasharray="4 3" markerEnd="url(#arrow-st)" />

      <rect x="532" y="38" width="208" height="72" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="636" y="68" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Domain Event Listeners
      </text>
      <text x="636" y="86" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Email · Push · Audit Logs
      </text>

      <rect x="532" y="154" width="208" height="82" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="636" y="186" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Shared Database
      </text>
      <text x="636" y="204" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Zero Downtime During Migration
      </text>
    </svg>
  );
}

function OpenApiSdkDiagram() {
  return (
    <svg
      viewBox="0 0 760 275"
      className="w-full h-auto"
      role="img"
      aria-label="Standard Schema to OpenAPI 3.0 and committed generated SDKs for web and mobile diagram"
    >
      <ArrowDef id="arrow-oas" />

      <rect x="16" y="84" width="166" height="96" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="99" y="114" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        API Standard Schema
      </text>
      <text x="99" y="134" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Zod Request + Envelope
      </text>
      <text x="99" y="152" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#525252">
        0ms SWC Build Cost
      </text>

      <line x1="182" y1="132" x2="236" y2="132" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-oas)" />

      <rect x="238" y="84" width="170" height="96" rx="10" fill="#0a0a0a" />
      <text x="323" y="114" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fafaf9">
        In-Process OpenAPI 3.0
      </text>
      <text x="323" y="134" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Single Spec Source
      </text>
      <text x="323" y="152" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#a3a3a3">
        CI Zero-Drift Gate
      </text>

      <path d="M 408 112 C 446 112, 446 66, 488 66" fill="none" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-oas)" />
      <path d="M 408 152 C 446 152, 446 198, 488 198" fill="none" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-oas)" />

      <rect x="490" y="28" width="250" height="76" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="615" y="56" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Web App (Committed SDK)
      </text>
      <text x="615" y="76" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Isolated Docker Build Ready
      </text>

      <rect x="490" y="160" width="250" height="76" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
      <text x="615" y="188" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
        Mobile App (Committed SDK)
      </text>
      <text x="615" y="208" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
        Isolated Cloud Build (EAS) Ready
      </text>
    </svg>
  );
}

function MultiBranchDiagram() {
  return (
    <svg
      viewBox="0 0 760 280"
      className="w-full h-auto"
      role="img"
      aria-label="Multi-tenant to multi-branch hierarchy with contract access snapshots and offline replay diagram"
    >
      <ArrowDef id="arrow-mb" />

      <rect x="24" y="24" width="712" height="62" rx="10" fill="#0a0a0a" />
      <text x="380" y="51" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fafaf9">
        Organization / Tenant Scope
      </text>
      <text x="380" y="70" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d4d4d4">
        Shared Member Identity · Tenant Timezone · Billing Owner · Global Catalog Pricing
      </text>

      <line x1="160" y1="86" x2="160" y2="128" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-mb)" />
      <line x1="380" y1="86" x2="380" y2="128" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-mb)" />
      <line x1="600" y1="86" x2="600" y2="128" stroke="#0a0a0a" strokeWidth="1.2" markerEnd="url(#arrow-mb)" />

      {[
        { x: 24, title: "Branch A (MAIN)", sub: "Legacy NULL → MAIN" },
        { x: 264, title: "Branch B (Active)", sub: "Scoped POS & Stock" },
        { x: 504, title: "Branch C (Future)", sub: "Auto-included if ALL" },
      ].map((b) => (
        <g key={b.title}>
          <rect x={b.x} y="130" width="232" height="66" rx="10" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.2" />
          <text x={b.x + 116} y="158" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0a0a0a">
            {b.title}
          </text>
          <text x={b.x + 116} y="177" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#737373">
            {b.sub}
          </text>
        </g>
      ))}

      <rect x="24" y="218" width="712" height="40" rx="8" fill="#fafaf9" stroke="#0a0a0a" strokeOpacity="0.25" strokeDasharray="4 4" />
      <text x="380" y="242" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#525252">
        Access Snapshot (ALL / SELECTED / SINGLE) · Offline Queue Revalidates Actor &amp; Branch on Replay
      </text>
    </svg>
  );
}

function BoundedContextsDiagram() {
  return (
    <svg
      viewBox="0 0 760 280"
      className="w-full h-auto"
      role="img"
      aria-label="Separated booking lifecycle, payment state, and platform settlement bounded contexts diagram"
    >
      <ArrowDef id="arrow-bc" />

      {[
        {
          x: 20,
          title: "1. Booking Lifecycle",
          lines: ["Requested → Awaiting Pay", "Confirmed → Checked In", "Checked Out / No-Show"],
          dark: false,
        },
        {
          x: 272,
          title: "2. Payment State",
          lines: ["Not Due → Due", "Gateway Verified", "Reimbursement (Separate)"],
          dark: true,
        },
        {
          x: 524,
          title: "3. Settlement & Payout",
          lines: ["Platform Collection", "Immutable Payout Snapshot", "Partner Batch (Read-Only)"],
          dark: false,
        },
      ].map((col, idx) => (
        <g key={col.title}>
          <rect
            x={col.x}
            y="42"
            width="216"
            height="148"
            rx="12"
            fill={col.dark ? "#0a0a0a" : "#ffffff"}
            stroke="#0a0a0a"
            strokeWidth="1.2"
          />
          <text
            x={col.x + 108}
            y="72"
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill={col.dark ? "#fafaf9" : "#0a0a0a"}
          >
            {col.title}
          </text>
          {col.lines.map((line, i) => (
            <text
              key={line}
              x={col.x + 108}
              y={104 + i * 24}
              textAnchor="middle"
              fontSize="9.5"
              fontFamily="monospace"
              fill={col.dark ? "#d4d4d4" : "#525252"}
            >
              {line}
            </text>
          ))}
          {idx < 2 && (
            <line
              x1={col.x + 216}
              y1="116"
              x2={col.x + 250}
              y2="116"
              stroke="#0a0a0a"
              strokeWidth="1.2"
              markerEnd="url(#arrow-bc)"
            />
          )}
        </g>
      ))}

      <rect x="20" y="216" width="720" height="40" rx="8" fill="#fafaf9" stroke="#0a0a0a" strokeOpacity="0.25" strokeDasharray="4 4" />
      <text x="380" y="240" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#525252">
        Append-Only Lifecycle Events · Platform-Collected Funds Never Mix with Front-Desk Cash
      </text>
    </svg>
  );
}

export default function BlogDiagram({ id, caption, lang }: Props) {
  return (
    <figure className="my-8 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-3 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-muted">
        <span>Architecture Diagram</span>
        <span>Blueprint</span>
      </div>
      <div className="overflow-x-auto">
        {id === "multitenant-isolation" && <MultitenantDiagram />}
        {id === "online-payment-flow" && <OnlinePaymentDiagram />}
        {id === "component-extraction" && <ComponentExtractionDiagram />}
        {id === "event-driven-outbox" && <EventDrivenOutboxDiagram />}
        {id === "redis-resilience" && <RedisResilienceDiagram />}
        {id === "timezone-cron-pipeline" && <TimezoneCronDiagram />}
        {id === "db-index-pool" && <DbIndexPoolDiagram />}
        {id === "strangler-refactor" && <StranglerRefactorDiagram />}
        {id === "openapi-sdk-sync" && <OpenApiSdkDiagram />}
        {id === "multibranch-evolution" && <MultiBranchDiagram />}
        {id === "bounded-contexts-booking" && <BoundedContextsDiagram />}
      </div>
      <figcaption
        className={`mt-4 pt-3 border-t border-border text-[13px] text-muted ${
          lang === "my" ? "font-myanmar" : ""
        }`}
      >
        {caption}
      </figcaption>
    </figure>
  );
}
