import type { BlogPost } from "./types";

export const postsPart1: BlogPost[] = [
  {
    slug: "how-multi-tenant-systems-quietly-leak-data",
    date: "2026-11-18",
    category: "System Design",
    tags: ["Multi-Tenant", "PostgreSQL", "Backend", "Architecture"],
    content: {
      en: {
        title:
          "Why Adding a Tenant Column Is the Easy Part: How Multi-Tenant Systems Quietly Leak Data",
        excerpt:
          "Turning a single-tenant app into a multi-tenant SaaS looks simple on a whiteboard. Here is a closer look at the hidden failure modes — interactive transactions, background workers, composite indexes, and noisy neighbors — and how to design isolation that actually holds up.",
        readTime: "11 min read",
        sections: [
          {
            heading: "How cross-tenant leaks actually happen in real teams",
            paragraphs: [
              "When you migrate a working single-tenant application into a multi-tenant SaaS product, the schema migration is rarely the stressful part. Adding a tenant identifier column to your tables and updating a handful of controllers takes an afternoon. In those first few weeks, everything looks tidy and manageable.",
              "The quiet danger appears months later, once the product is live and multiple developers are shipping features every week. Someone builds a quick CSV export for accounting, adds a new dashboard filter, or writes a nightly cleanup script and forgets one tenant filter in a nested query. The database does not complain. The HTTP response returns 200 OK. Even your local test suite stays green because the local seed database only has one business in it.",
              "Then on a busy Monday morning, a client opens their revenue summary and sees unfamiliar customer names from another company on the same platform. That single incident costs far more trust than any feature delay ever would.",
              "The lesson here is simple: tenant isolation works best when it is treated as a runtime guarantee rather than a developer memory test. If normal feature code cannot accidentally query across tenants without explicitly opting in, human fatigue stops being a security vulnerability.",
            ],
          },
          {
            heading: "Request-scoped async context paired with an ORM boundary",
            paragraphs: [
              "One of the cleanest patterns in Node.js backends is pairing AsyncLocalStorage with a central ORM query boundary. Instead of threading a tenant identifier manually through controllers, services, helpers, and repositories, you resolve the tenant exactly once at the entry edge.",
              "For HTTP requests, an authentication guard extracts the active tenant from a signed JWT claim or verified subdomain and binds it into an async context store for the lifetime of that request. For background workers and scheduled jobs, a lightweight runner iterates over active tenants and wraps each tenant's execution inside its own isolated context.",
              "Below that boundary, feature services stay focused on business logic. When any query reaches the ORM layer, a central query interceptor inspects the active async context and automatically injects the tenant filter on reads, updates, deletes, and inserts. Developers still write expressive, readable domain code, while the runtime guarantees scoping underneath.",
              "Just as important is deciding what happens when context is missing. Failing closed — throwing an immediate error if a tenant-scoped table is queried outside an initialized context — is much safer than falling back to an unfiltered query. Cross-tenant platform views or super-admin analytics can still exist, simply by entering an explicit, audited bypass scope.",
            ],
            diagram: {
              id: "multitenant-isolation",
              caption:
                "Tenant context is resolved once at the edge and enforced automatically at the ORM/Unit-of-Work boundary. Missing context fails closed instead of returning unfiltered rows.",
            },
            bullets: [
              "Resolve tenant identity from trusted server-verified sources (signed tokens or verified hosts), never from an unverified request body field.",
              "Fail closed whenever a tenant-scoped model is accessed without an active tenant context.",
              "Keep super-admin and cross-tenant analytics inside an explicit, logged bypass scope so global overrides are easy to audit.",
              "Treat background jobs and queue consumers as first-class entry points that initialize their own per-tenant context.",
            ],
          },
          {
            heading: "The subtle blind spot: interactive database transactions",
            paragraphs: [
              "A surprising number of teams build request-scoped ORM middleware, verify their GET endpoints, and assume isolation is finished — only to get bitten later inside an interactive database transaction.",
              "In several popular ORMs, middleware or query extensions registered on the root database client do not automatically wrap raw interactive transaction handles, or they skip nested relation writes inside a transaction callback. As a result, simple list endpoints stay strictly isolated while complex multi-step writes — like issuing a refund, adjusting stock, or transferring balances — can quietly run without the tenant constraint.",
              "Even worse, because transactions are usually written for the highest-stakes financial paths in your app, a missing tenant check inside a transaction is the exact place where a bug hurts the most.",
              "Wrapping transactions inside a small Unit-of-Work abstraction solves this cleanly. Feature services ask the Unit-of-Work to execute an atomic block, and the helper reads the current async tenant context and exposes only tenant-bound repositories inside the callback. Raw transaction clients never leak into business services.",
            ],
            callout: {
              label: "Architecture note",
              body: "Pair your ORM boundary with PostgreSQL Row-Level Security (RLS) if your compliance posture requires defense-in-depth. Even if a raw SQL reporting query bypasses the ORM entirely, database-level policies still block cross-tenant reads.",
            },
          },
          {
            heading: "Composite indexing, unique constraints, and noisy neighbors",
            paragraphs: [
              "Once data isolation is solid, the next challenge is performance as tenant count grows. In a shared PostgreSQL table, rows from every client live side by side on disk. A single-column index on created_at or status quickly loses selectivity because Postgres has to scan across dozens of tenants to find matching rows for one business.",
              "Leading your composite B-tree indexes with the tenant key — for example (tenant_key, status, created_at DESC) — allows PostgreSQL to jump straight to one tenant's slice of the index before filtering or sorting. The same thinking applies to uniqueness: scoping unique constraints to (tenant_key, email) or (tenant_key, invoice_code) ensures one business creating an invoice number never blocks another business from using the same sequence.",
              "You also want to protect small tenants from noisy neighbors. When one large tenant runs a heavy twelve-month export or an unpaginated search, it can saturate CPU or database connections for everyone else on the cluster. Capping maximum page sizes, enforcing reasonable statement timeouts, and offloading heavy CSV/PDF reports to background queues keeps latency predictable across all tenants.",
            ],
            table: {
              headers: ["Tenancy Model", "Best Fit", "Ops Overhead", "Key Tradeoff"],
              rows: [
                [
                  "Shared DB + Tenant Key",
                  "10–500 SMB tenants, rapid onboarding",
                  "Low (single migration pipeline)",
                  "Needs runtime scoping, composite indexes & guardrails",
                ],
                [
                  "Schema-per-Tenant",
                  "Moderate logical separation",
                  "Medium (migrate every schema)",
                  "Connection pooling & catalog bloat past ~100 schemas",
                ],
                [
                  "Database-per-Tenant",
                  "Strict enterprise / legal residency",
                  "High (provisioning, backups, pools)",
                  "Onboarding becomes an infrastructure deployment",
                ],
              ],
            },
          },
          {
            heading: "Testing isolation so future refactors stay safe",
            paragraphs: [
              "The highest-leverage habit for a multi-tenant codebase is seeding at least two distinct tenants in your integration test database from day one. When tests only ever run with one tenant, missing WHERE clauses remain invisible.",
              "For every critical resource, write a paired isolation test: create a record as Tenant A, then attempt to read, update, and delete that exact ID as Tenant B, asserting a 404 or empty result every time. Include one test specifically exercising transactional writes and scheduled jobs.",
              "When isolation is enforced at runtime and continuously verified by two-tenant integration tests, onboarding a new business stops being an engineering release and becomes a smooth five-minute workflow.",
            ],
          },
        ],
      },
      my: {
        title:
          "Tenant Column ထည့်ရုံနဲ့ မပြီးသေးတဲ့ Multi-Tenant Architecture — Data Leak တွေ ဘယ်လိုတိတ်တဆိတ် ဖြစ်တတ်လဲ",
        excerpt:
          "Single-tenant app တစ်ခုကို Multi-tenant SaaS ပြောင်းတဲ့အခါ whiteboard ပေါ်မှာ ရိုးရှင်းသလို ထင်ရပေမဲ့ production မှာ interactive transaction၊ background job၊ composite index နဲ့ noisy neighbor ပြဿနာတွေကို ဘယ်လိုစနစ်တကျ ကာကွယ်သင့်လဲဆိုတာ အသေးစိတ် မျှဝေထားပါတယ်။",
        readTime: "၁၁ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "Production မှာ Cross-Tenant Data Leak တွေ တကယ်ဘယ်လိုဖြစ်လာတတ်လဲ",
            paragraphs: [
              "အလုပ်လုပ်နေပြီးသား single-tenant application တစ်ခုကို multi-tenant SaaS အဖြစ် ပြောင်းလဲတဲ့အခါ database migration လုပ်ရတဲ့အပိုင်းက အခက်ဆုံးမဟုတ်တတ်ပါဘူး။ Table တွေမှာ tenant identifier column ထည့်ပြီး controller နဲ့ service အနည်းငယ်ကို ပြင်လိုက်တာက တစ်ရက်လောက်နဲ့ ပြီးသွားနိုင်ပါတယ်။ အစပိုင်း ရက်သတ္တပတ်တွေမှာတော့ အားလုံး သပ်သပ်ရပ်ရပ် အဆင်ပြေနေသလို ထင်ရပါတယ်။",
              "တကယ့်ပြဿနာက လအနည်းငယ်ကြာပြီး team ထဲမှာ developer အများကြီး feature အသစ်တွေ ဆက်တိုက်ထည့်လာတဲ့အခါမှ စတတ်ပါတယ်။ တစ်ယောက်ယောက်က accounting အတွက် CSV export အသစ်တစ်ခု၊ dashboard filter တစ်ခု ဒါမှမဟုတ် nightly cleanup script တစ်ခု ရေးရင်း nested query တစ်နေရာမှာ tenant filter တစ်ကြောင်း မေ့ကျန်ခဲ့နိုင်ပါတယ်။ Database က error မပေးသလို HTTP response ကလည်း 200 OK ပဲ ပြန်ပေးနေပါတယ်။ Local test database မှာလည်း client တစ်ခုတည်းပဲ seed လုပ်ထားရင် test တွေအကုန် အောင်နေတတ်ပါတယ်။",
              "အဲဒီနောက် အလုပ်ရှုပ်နေတဲ့ တနင်္လာမနက်တစ်ခုမှာ client တစ်ယောက်က သူ့ရဲ့ ဝင်ငွေစာရင်းကို ဖွင့်ကြည့်ရင်း တခြားကုမ္ပဏီတစ်ခုရဲ့ customer နာမည်တွေ ရောပါနေတာကို မြင်သွားတဲ့အခါ ယုံကြည်မှုကို အကြီးအကျယ် ထိခိုက်စေနိုင်ပါတယ်။",
              "ဒါကြောင့် tenant isolation ကို developer တွေရဲ့ မှတ်ဉာဏ်နဲ့ code review တစ်ခုတည်းအပေါ်ပဲ မမှီခိုဘဲ runtime architecture ကိုယ်တိုင်က အလိုအလျောက် ထိန်းပေးနိုင်အောင် တည်ဆောက်ထားတာက ရေရှည်မှာ အများကြီးပိုစိတ်ချရပါတယ်။",
            ],
          },
          {
            heading: "Request-Scoped Async Context နဲ့ ORM Boundary တွဲဖက်အသုံးပြုပုံ",
            paragraphs: [
              "Node.js backend တွေမှာ feature code တွေကို ရှင်းရှင်းလင်းလင်း ထားချင်တဲ့အခါ AsyncLocalStorage နဲ့ central ORM query boundary ကို တွဲသုံးတာက အရမ်းအဆင်ပြေတဲ့ နည်းလမ်းတစ်ခုပါ။ Function တိုင်း၊ service တိုင်းမှာ tenant parameter ကို လက်နဲ့ အဆင့်ဆင့် ပို့နေစရာမလိုဘဲ request ဝင်လာတဲ့ အစွန်ဆုံးအလွှာမှာ တစ်ကြိမ်တည်း သတ်မှတ်ပေးလိုက်ရုံပါပဲ။",
              "HTTP request တွေအတွက် authentication guard က signed JWT claim ဒါမှမဟုတ် verified subdomain ကနေ active tenant ကို ဖတ်ပြီး အဲဒီ request တစ်ခုလုံးအတွက် async context ထဲ ချိတ်ပေးလိုက်ပါတယ်။ Background worker တွေနဲ့ scheduled job တွေမှာတော့ active tenant စာရင်းကို အရင်ဆွဲထုတ်ပြီး tenant တစ်ခုချင်းစီရဲ့ အလုပ်ကို သူ့ရဲ့ သီးသန့် context boundary ထဲမှာ run ပေးနိုင်ပါတယ်။",
              "အဲဒီအောက်က feature service တွေက business logic ကိုပဲ အာရုံစိုက်ရေးသွားနိုင်ပြီး query တစ်ခု database အလွှာရောက်တဲ့အခါ central ORM interceptor က active tenant context ကို ဖတ်ကာ read၊ update၊ delete နဲ့ insert တိုင်းမှာ tenant filter ကို အလိုအလျောက် ထည့်ပေးသွားပါတယ်။",
              "Context မရှိတဲ့အခြေအနေကို ဘယ်လိုကိုင်တွယ်မလဲဆိုတာလည်း အရေးကြီးပါတယ်။ Active tenant context မရှိဘဲ tenant-scoped table ကို query လုပ်မိတဲ့အခါ unfiltered data ပြန်ပေးမယ့်အစား runtime error ချက်ချင်းပြန်ပေးတဲ့ fail-closed ပုံစံက အများကြီးပိုလုံခြုံပါတယ်။ Super-admin analytics လို cross-tenant ကြည့်ဖို့ လိုအပ်တဲ့နေရာတွေကိုတော့ audit လုပ်လို့ရတဲ့ explicit bypass scope သီးသန့်ခွဲထားပေးနိုင်ပါတယ်။",
            ],
            diagram: {
              id: "multitenant-isolation",
              caption:
                "Request အဝင်မှာ tenant context ကို တစ်ကြိမ်တည်း သတ်မှတ်ပေးပြီး ORM / Unit-of-Work အလွှာမှာ query တိုင်းကို အလိုအလျောက် filter ထည့်ပေးပုံ။ Context မရှိရင် fail-closed ဖြစ်အောင် တားထားပါတယ်။",
            },
            bullets: [
              "Tenant identity ကို client request body ကနေ တိုက်ရိုက်မယူဘဲ server က verify လုပ်ထားတဲ့ signed token ဒါမှမဟုတ် subdomain ကနေပဲ ယူသင့်ပါတယ်။",
              "Active tenant context မရှိဘဲ tenant-scoped model ကို query လုပ်မိရင် fail-closed ဖြစ်အောင် error ပြန်ပေးထားတာ ပိုစိတ်ချရပါတယ်။",
              "Cross-tenant analytics နဲ့ platform admin flow တွေကို သီးသန့် audit လုပ်လို့ရတဲ့ bypass scope နဲ့ပဲ ခွင့်ပြုထားသင့်ပါတယ်။",
              "Background queue consumer တွေနဲ့ cron job တွေမှာလည်း tenant context ကို သေချာ initialize လုပ်ပေးဖို့ လိုအပ်ပါတယ်။",
            ],
          },
          {
            heading: "အများစု သတိမထားမိတတ်တဲ့ Interactive Database Transaction ပြဿနာ",
            paragraphs: [
              "Team တော်တော်များများက ORM middleware ထည့်ပြီး GET endpoint တွေကို စမ်းကြည့်လိုက်လို့ အဆင်ပြေသွားရင် isolation ပြီးပြီလို့ ယူဆတတ်ကြပါတယ်။ ဒါပေမဲ့ production မှာ မထင်မှတ်ဘဲ ကြုံရတတ်တဲ့ gap တစ်ခုက interactive database transaction တွေထဲမှာ ရှိနေတတ်ပါတယ်။",
              "ORM တော်တော်များများမှာ root database client ပေါ် ချိတ်ထားတဲ့ middleware ဒါမှမဟုတ် extension တွေက raw interactive transaction callback ထဲက tx client မှာ အလိုအလျောက် အလုပ်မလုပ်တတ်ပါဘူး။ ဒါမှမဟုတ် nested relation write တွေမှာ ကွဲပြားစွာ အလုပ်လုပ်တတ်ပါတယ်။",
              "အဲဒီအခါ ရိုးရိုး read query တွေက လုံခြုံနေပေမဲ့ ငွေပြန်အမ်းတာ၊ stock နှုတ်တာ၊ balance ပြင်တာလို အရေးကြီးဆုံး financial transaction တွေထဲမှာ tenant filter ပြုတ်ကျသွားနိုင်ခြေ ရှိနေပါတယ်။",
              "ဒါကို သပ်သပ်ရပ်ရပ် ဖြေရှင်းနိုင်တဲ့နည်းက database transaction တွေကို Unit-of-Work wrapper တစ်ခုနဲ့ အုပ်ထားပေးတာပါ။ Feature service တွေက raw transaction client ကို တိုက်ရိုက်မသုံးဘဲ Unit-of-Work ကနေ ထုတ်ပေးတဲ့ tenant-scoped repository တွေကနေပဲ ရေးသွားတဲ့အခါ atomic write တွေထဲမှာပါ isolation အပြည့်အဝ ရှိနေပါတယ်။",
            ],
            callout: {
              label: "ထပ်ဆင့်လုံခြုံရေး အကြံပြုချက်",
              body: "Compliance လိုအပ်ချက် မြင့်မားတဲ့ စနစ်တွေမှာ ORM boundary အပြင် PostgreSQL Row-Level Security (RLS) ကိုပါ တွဲသုံးထားနိုင်ပါတယ်။ အဲဒီအခါ raw SQL reporting query တစ်ခုခုက ORM ကို ကျော်သွားရင်တောင် database level မှာ ဆက်လက်ကာကွယ်ပေးထားနိုင်ပါတယ်။",
            },
          },
          {
            heading: "Composite Indexing၊ Unique Constraint နဲ့ Noisy Neighbor ကာကွယ်ခြင်း",
            paragraphs: [
              "Isolation စိတ်ချရပြီဆိုရင် tenant အရေအတွက် တိုးလာတာနဲ့အမျှ query performance ကိုပါ ကြိုတင်စဉ်းစားထားဖို့ လိုလာပါတယ်။ Shared PostgreSQL table တစ်ခုတည်းမှာ business အားလုံးရဲ့ row တွေ ရောနှောသိမ်းထားတဲ့အခါ status ဒါမှမဟုတ် created_at တစ်ခုတည်းကို index တင်ထားရုံနဲ့ query တွေ တဖြည်းဖြည်း နှေးလာတတ်ပါတယ်။",
              "အသုံးများတဲ့ query တိုင်းအတွက် tenant key ကို ရှေ့ဆုံးမှာထားတဲ့ composite B-tree index — ဥပမာ (tenant_key, status, created_at DESC) — တင်ထားပေးရင် PostgreSQL က သက်ဆိုင်ရာ tenant ရဲ့ index slice ကိုပဲ တိုက်ရိုက်ဖြတ်ရှာနိုင်ပါတယ်။ Email ဒါမှမဟုတ် invoice code လို unique constraint တွေကိုလည်း (tenant_key, email) အနေနဲ့ scope လုပ်ထားမှ tenant တစ်ခုနဲ့တစ်ခု နံပါတ်တူနေလို့ error တက်တာမျိုး မဖြစ်မှာပါ။",
              "တစ်ဆက်တည်းမှာပဲ client ကြီးတစ်ခုက တစ်နှစ်စာ report ကြီးတစ်ခုကို တစ်ခါတည်း ဆွဲထုတ်လိုက်လို့ တခြား client တွေပါ နှေးသွားတဲ့ noisy neighbor ပြဿနာကို ကာကွယ်ဖို့ list endpoint တွေမှာ page size ကန့်သတ်ထားတာ၊ statement timeout သတ်မှတ်ထားတာနဲ့ ကြီးမားတဲ့ CSV/PDF export တွေကို background queue ကနေ run ပေးတာတွေက အများကြီး အထောက်အကူပြုပါတယ်။",
            ],
            table: {
              headers: ["Tenancy Model", "အသင့်တော်ဆုံးအခြေအနေ", "ထိန်းသိမ်းရမှု", "အဓိက Tradeoff"],
              rows: [
                [
                  "Shared DB + Tenant Key",
                  "Client ၁၀ မှ ၅၀၀ အထိ၊ မြန်မြန် onboard လုပ်လိုချိန်",
                  "နည်း (Migration တစ်ခုတည်း)",
                  "Runtime scoping နဲ့ composite index တိကျဖို့ လိုအပ်",
                ],
                [
                  "Schema-per-Tenant",
                  "အလယ်အလတ် ခွဲခြားထားလိုချိန်",
                  "အလယ်အလတ် (Schema တိုင်း migrate)",
                  "Schema ၁၀၀ ကျော်ရင် connection pool & catalog လေးလာနိုင်",
                ],
                [
                  "Database-per-Tenant",
                  "Enterprise / Data residency compliance လိုအပ်ချိန်",
                  "များ (DB, backup, pool ခွဲထိန်း)",
                  "Client အသစ်တိုင်းအတွက် infra အလုပ်ပိုလာ",
                ],
              ],
            },
          },
          {
            heading: "နောင်တစ်ချိန် Refactor လုပ်လည်း စိတ်ချရအောင် Two-Tenant Test တွေ ရေးထားခြင်း",
            paragraphs: [
              "Multi-tenant codebase တစ်ခုကို ရေရှည်စိတ်ချရအောင် ထိန်းဖို့ အကောင်းဆုံးအလေ့အကျင့်က integration test database ထဲမှာ အစကတည်းက အနည်းဆုံး tenant ၂ ခု seed လုပ်ထားတာပါ။ Tenant တစ်ခုတည်းနဲ့ပဲ test run နေသမျှ ကျန်ခဲ့တဲ့ WHERE clause တွေကို မြင်ရမှာ မဟုတ်ပါဘူး။",
              "အရေးကြီးတဲ့ resource တိုင်းအတွက် Tenant A အနေနဲ့ record ဖန်တီးပြီး Tenant B အနေနဲ့ အဲဒီ ID ကို ဖတ်တာ၊ ပြင်တာ၊ ဖျက်တာ စမ်းကြည့်တဲ့အခါ 404 ဒါမှမဟုတ် empty list ပဲ ပြန်ရကြောင်း စစ်ဆေးတဲ့ test တွေ ထည့်ထားသင့်ပါတယ်။ Transaction write တွေနဲ့ scheduled job တွေကိုပါ အဲဒီလို ထည့်စစ်ထားရင် နောင်တစ်ချိန် refactor လုပ်တဲ့အခါလည်း ယုံကြည်မှုအပြည့်နဲ့ deploy လုပ်နိုင်ပါတယ်။",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "the-59th-minute-payment-bug",
    date: "2026-10-29",
    category: "Backend",
    tags: ["Payments", "Webhooks", "Distributed Systems", "Mobile"],
    content: {
      en: {
        title:
          "The 59th-Minute Payment Bug: How Online Gateways, Expiry Jobs, and Mobile OS Kills Collide",
        excerpt:
          "Online payment integrations always look effortless in sandbox. Here is what actually happens when real users pay at the last second, banks retry webhooks, and mobile operating systems kill your app mid-checkout.",
        readTime: "10 min read",
        sections: [
          {
            heading: "Why sandbox checkouts hide the hardest payment bugs",
            paragraphs: [
              "In a sandbox environment, integrating an online payment gateway — whether QR rails, mobile wallets, or 3DS card checkouts — feels almost deceptively simple. You call the provider's API to create a payment session, redirect the user, tap the test Approve button, receive a clean webhook two seconds later, and mark the order confirmed.",
              "Production behaves very differently. Real customers switch to a banking app over flaky cellular data, tap the Pay button twice when a spinner freezes, wait until the final minute of a reservation timer, or lock their phone while waiting for an OTP. Meanwhile, payment gateways routinely deliver webhooks out of order, retry them multiple times on brief timeouts, or settle a transfer fifteen seconds after the user already closed the screen.",
              "Because of all those moving parts, a reliable payment integration is less about calling an HTTP endpoint and more about designing a resilient state machine where every transition is idempotent, locked, and auditable.",
            ],
            diagram: {
              id: "online-payment-flow",
              caption:
                "Checkout holds reserve inventory while gateway webhooks and server status polling converge into a single signature-verified, idempotent settlement layer.",
            },
          },
          {
            heading: "Idempotency keys and cryptographic webhook verification",
            paragraphs: [
              "Before a payment flow touches real money, two guardrails do most of the heavy lifting. The first is generating a deterministic idempotency key for each checkout attempt. If a user double-taps Pay or a mobile client retries a timed-out request, your server and the payment gateway recognize the same key and return the existing payment session rather than creating a second charge.",
              "The second guardrail lives on your webhook endpoint. Every incoming callback should verify the gateway's cryptographic signature using constant-time comparison and validate the payload timestamp before touching your database. Never trust a client-side redirect URL alone to confirm that funds were captured.",
              "Because gateways retry webhooks whenever your server responds slowly or a network hop drops, your settlement logic must be strictly idempotent. Storing the gateway's external transaction reference under a unique database constraint — and wrapping the booking update in a row-level lock — ensures that receiving the same webhook three times still produces exactly one confirmation and one receipt email.",
            ],
            bullets: [
              "Verify webhook signatures and timestamps before running any business logic.",
              "Enforce a unique database constraint on the gateway's external transaction ID so duplicate webhooks become harmless no-ops.",
              "Commit the core payment and reservation state first, then send emails, SMS, or push notifications asynchronously so slow third-party services never cause webhook timeouts.",
            ],
          },
          {
            heading: "Walking through the 59th-minute race condition",
            paragraphs: [
              "Consider a hotel or ticket reservation system that holds inventory for 60 minutes while awaiting payment. At minute 59, a guest taps Pay, jumps into their mobile wallet, enters their PIN, and approves the transfer. At 60:02, your scheduled expiry job wakes up, sees that the payment deadline has passed, flips the booking to EXPIRED, and returns the room to available inventory.",
              "Eight seconds later, the bank's webhook arrives confirming the payment succeeded. Now your system has captured real funds for a cancelled booking, and another guest may already be checking out that exact room.",
              "Solving this race requires coordinating your expiry job with active gateway attempts. Whenever a payment attempt was initiated before the deadline and is still pending settlement, the expiry job should skip expiring that reservation and instead query the gateway's transaction status API (or honor a short settlement grace window) before releasing inventory.",
              "Even with a grace window, rare banking delays can still happen. Designing a clean reconciliation state for late-captured payments — where funds are recorded safely and operations staff are alerted immediately — prevents silent financial loss and protects inventory integrity at the same time.",
            ],
            callout: {
              label: "Defensive state transition",
              body: "Always check the current booking status inside the same row-locked transaction that confirms payment. If an expiry job already released the room, route the captured payment to a dedicated reconciliation queue rather than blindly flipping an expired booking back to confirmed.",
            },
          },
          {
            heading: "Surviving mobile OS kills on deep-link returns",
            paragraphs: [
              "Backend timing is only half the story when your checkout lives inside a mobile app. On budget and mid-range phones, switching from your app to a mobile wallet or banking app often pushes your app into the background where the OS kills it to reclaim RAM.",
              "When the wallet finishes the transfer and hands control back via a deep link to your payment-complete screen, your mobile app performs a cold start. If your root layout mounts a splash screen, version check, or promotional banner that automatically redirects to the home tab once it finishes loading, it will wipe out the payment-complete screen mid-verification.",
              "Keeping startup navigation route-aware — so it never overrides an incoming deep link — and pairing the deep-link screen with an idempotent backend status-polling endpoint ensures customers always see an accurate confirmation even if the webhook arrived two seconds earlier or later.",
            ],
          },
          {
            heading: "Atomic payout snapshots and cancellation locks",
            paragraphs: [
              "In marketplaces that settle payouts to partner merchants or hotels, collecting payment is only half the financial lifecycle. Promotional discounts, platform commissions, and net partner payouts should be calculated and persisted as an immutable snapshot inside the exact same database transaction that confirms the payment. Recalculating payouts weeks later is fragile because commission tiers or promo rules inevitably change.",
              "Similarly, cancellation handlers and payout batch jobs should guard against each other atomically inside the database transaction. Checking that a payout snapshot has not yet been batched — and locking the row before marking it ineligible — prevents the painful edge case where a partner receives a payout for a booking that was simultaneously refunded to the customer.",
            ],
            table: {
              headers: ["Failure Mode", "Real-World Impact", "Clean Architectural Guard"],
              rows: [
                [
                  "Duplicate Webhook",
                  "Double confirmation or duplicate emails",
                  "Unique external tx ID + row-level lock",
                ],
                [
                  "59th-Minute Expiry Race",
                  "Money captured on an expired/released slot",
                  "In-flight attempt guard + gateway status query",
                ],
                [
                  "Mobile Cold-Start Kill",
                  "Startup redirect wipes payment-result screen",
                  "Route-aware startup hook + server status poll",
                ],
                [
                  "Cancel vs. Payout Batch",
                  "Partner paid while customer is also refunded",
                  "Atomic batch-lock check inside cancellation tx",
                ],
              ],
            },
          },
        ],
      },
      my: {
        title:
          "၅၉ မိနစ်မြောက်မှာ ဖြစ်တတ်တဲ့ Payment Bug — Online Gateway၊ Expiry Job နဲ့ Mobile OS တွေ ဘယ်လိုတိုက်မိတတ်လဲ",
        excerpt:
          "Sandbox ထဲမှာ Online Payment Gateway ချိတ်ရတာ အရမ်းချောမွေ့ပေမဲ့ Production မှာ နောက်ဆုံးမိနစ်ကျမှ ငွေရှင်းတဲ့ user တွေ၊ ဘဏ်က webhook ထပ်ပို့တာတွေနဲ့ ဖုန်း OS က app ကို ပိတ်ချလိုက်တာတွေ တိုက်မိတဲ့အခါ ဘယ်လိုကာကွယ်သင့်လဲဆိုတာ အသေးစိတ် မျှဝေထားပါတယ်။",
        readTime: "၁၀ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "Sandbox မှာ မမြင်ရဘဲ Production ကျမှ ပေါ်လာတတ်တဲ့ Payment ပြဿနာများ",
            paragraphs: [
              "Sandbox ပတ်ဝန်းကျင်မှာ QR payment၊ mobile wallet ဒါမှမဟုတ် 3DS card gateway တစ်ခုကို ချိတ်ဆက်ရတာ အတော်လေး ရိုးရှင်းသလို ခံစားရပါတယ်။ Gateway API ကို ခေါ်ပြီး payment session ဖန်တီးမယ်၊ test Approve ခလုတ်နှိပ်လိုက်ရင် ၂ စက္ကန့်အတွင်း webhook ဝင်လာပြီး booking ကို confirm လုပ်လိုက်ရုံပါပဲ။",
              "Production မှာတော့ အခြေအနေက လုံးဝကွာခြားသွားပါတယ်။ တကယ့် user တွေက mobile data မငြိမ်တဲ့နေရာကနေ ဘဏ် app ဘက် ကူးသွားတတ်သလို loading ခဏကြာရင် Pay ခလုတ်ကို နှစ်ခါဆက်နှိပ်မိတတ်ပါတယ်။ တချို့က reservation timer ကုန်ခါနီး နောက်ဆုံးမိနစ်မှ ငွေရှင်းတတ်သလို OTP စောင့်ရင်း ဖုန်း screen ပိတ်သွားတာမျိုးလည်း ရှိပါတယ်။ Payment gateway တွေဘက်ကလည်း network ခဏပြတ်ရင် webhook ကို အကြိမ်ကြိမ် ပြန်ပို့တတ်ပါတယ်။",
              "အဲဒီလို မထင်မှတ်ထားတဲ့ အခြေအနေတွေ အများကြီးရှိနေတဲ့အတွက် payment integration ဆိုတာ API တစ်ခုလှမ်းခေါ်ရုံမဟုတ်ဘဲ state transition တိုင်းကို idempotent ဖြစ်အောင်၊ lock ခံထားအောင် တည်ဆောက်ထားတဲ့ state machine တစ်ခုအဖြစ် မြင်ထားတာ ပိုစိတ်ချရပါတယ်။",
            ],
            diagram: {
              id: "online-payment-flow",
              caption:
                "Checkout hold ကနေတစ်ဆင့် QR / Wallet / Card gateway တွေဆီ ချိတ်ဆက်ပြီး Webhook နဲ့ Status Poll နှစ်ခုလုံးက Signature Verify + Idempotent Settlement Core ဆီ စုဆုံသွားပုံ။",
            },
          },
          {
            heading: "Idempotency Key နဲ့ Cryptographic Webhook Verification",
            paragraphs: [
              "တကယ့်ငွေကြေးစီးဆင်းမှု မစခင် အဓိကအကာအကွယ် ၂ ခု ထည့်ထားသင့်ပါတယ်။ ပထမတစ်ခုက checkout attempt တစ်ခုချင်းစီအတွက် deterministic idempotency key ထုတ်ပေးထားတာပါ။ User က Pay ခလုတ်ကို နှစ်ခါနှိပ်မိရင် ဒါမှမဟုတ် network timeout ဖြစ်လို့ client က retry ပြန်ခေါ်ရင် ငွေနှစ်ခါမဖြတ်မိဘဲ မူလ payment session ကိုပဲ ပြန်သုံးပေးနိုင်ပါတယ်။",
              "ဒုတိယတစ်ခုက webhook endpoint မှာ ဝင်လာတဲ့ payload တိုင်းရဲ့ cryptographic signature နဲ့ timestamp ကို database မထိခင် အရင်စစ်ဆေးတာပါ။ Client ဘက်က redirect URL တစ်ခုတည်းကို ကြည့်ပြီး ငွေဝင်ပြီလို့ ယူဆတာထက် server-to-server webhook (နဲ့ gateway status API) ကိုပဲ အဓိက source of truth အဖြစ် ထားသင့်ပါတယ်။",
              "Gateway တွေက response နှေးရင် webhook ကို ထပ်ပို့တတ်တဲ့အတွက် gateway ရဲ့ external transaction ID ကို database မှာ unique constraint ထားပြီး booking update ကို row-level lock နဲ့ ထိန်းထားပေးရင် webhook တစ်ခုတည်း ၃ ခါဝင်လာလည်း confirmation တစ်ကြိမ်တည်းပဲ ဖြစ်စေပါတယ်။",
            ],
            bullets: [
              "Business logic မစခင် webhook signature နဲ့ timestamp ကို အရင်စစ်ဆေးသင့်ပါတယ်။",
              "External transaction ID ကို unique constraint တင်ထားပေးရင် duplicate webhook တွေကြောင့် နှစ်ခါ confirm ဖြစ်တာမျိုး မရှိတော့ပါဘူး။",
              "Webhook handler မှာ core state update ကို transaction နဲ့ အရင်သိမ်းပြီး email၊ SMS နဲ့ push notification တွေကို background queue ကနေ ပို့ပေးတာက webhook timeout မဖြစ်အောင် ကူညီပေးပါတယ်။",
            ],
          },
          {
            heading: "၅၉ မိနစ်မြောက် Race Condition — Expiry Job နဲ့ Late Webhook",
            paragraphs: [
              "Hotel ဒါမှမဟုတ် လက်မှတ် booking စနစ်တစ်ခုက ငွေရှင်းဖို့ အခန်းကို မိနစ် ၆၀ ကြာ ထိန်းထားပေးတယ်ဆိုပါစို့။ ၅၉ မိနစ်မြောက်မှာ ဧည့်သည်က Pay နှိပ်ပြီး wallet app ထဲဝင်ကာ ငွေရှင်းလိုက်ပါတယ်။ မိနစ် ၆၀ နဲ့ ၂ စက္ကန့်မှာ scheduled expiry job က နိုးလာပြီး deadline ကျော်သွားပြီဆိုကာ booking ကို EXPIRED ပြောင်းပြီး အခန်းကို ပြန်ဖွင့်ပေးလိုက်နိုင်ပါတယ်။",
              "နောက် ၈ စက္ကန့်အကြာမှာ ဘဏ်ဘက်က ငွေဝင်သွားပြီဆိုတဲ့ webhook ရောက်လာတဲ့အခါ ဧည့်သည်ဆီက ပိုက်ဆံလည်းဖြတ်ပြီးပြီ၊ booking ကလည်း expire ဖြစ်သွားပြီး အဲဒီအခန်းကို တခြားဧည့်သည်တစ်ယောက်က ဝယ်ယူနေတာမျိုးပါ ဖြစ်လာနိုင်ပါတယ်။",
              "ဒီ race condition ကို ရှောင်ဖို့က expiry job နဲ့ active gateway attempt တွေကို ချိတ်ဆက်စစ်ဆေးပေးတာပါ။ Deadline မတိုင်ခင် စတင်ထားတဲ့ pending payment attempt ရှိနေသေးရင် ချက်ချင်း expire မလုပ်သေးဘဲ gateway ရဲ့ status query API ကို လှမ်းစစ်တာ (သို့မဟုတ် ခဏ settlement grace window စောင့်ပေးတာ) က ပြဿနာအများစုကို ကာကွယ်ပေးနိုင်ပါတယ်။",
              "တကယ်လို့ ဘဏ်ဘက်က အရမ်းနောက်ကျမှ settlement ဝင်လာပြီး အခန်းလွတ်မရှိတော့တဲ့ ရှားပါးအခြေအနေမျိုးမှာတော့ error ပစ်ပြီး ပစ်မထားဘဲ သီးသန့် reconciliation state ထဲ ပို့ပေးထားတာက ဧည့်သည်ရဲ့ ငွေစာရင်း မပျောက်အောင်ရော inventory မမှားအောင်ပါ ထိန်းပေးနိုင်ပါတယ်။",
            ],
            callout: {
              label: "State transition သတိပြုရန်",
              body: "Payment အတည်ပြုတဲ့ row-locked transaction ထဲမှာပဲ လက်ရှိ booking status ကို အမြဲပြန်စစ်သင့်ပါတယ်။ Expiry job က အခန်းကို ပြန်ဖွင့်ပေးပြီးသား ဖြစ်နေခဲ့ရင် expired booking ကို အတင်း confirmed ပြန်မပြောင်းဘဲ reconciliation queue ထဲ ပို့ပေးတာ ပိုစိတ်ချရပါတယ်။",
            },
          },
          {
            heading: "Mobile App Cold-Start ဖြစ်ချိန် Deep-Link ကို ချောမွေ့အောင် ထိန်းသိမ်းခြင်း",
            paragraphs: [
              "Mobile app တွေမှာ wallet app ဘက်ကို ငွေရှင်းဖို့ ကူးသွားတဲ့အခါ RAM နည်းတဲ့ ဖုန်းတွေမှာ OS က background ကျန်ခဲ့တဲ့ ကိုယ့် app ကို memory ပြန်ယူဖို့ ပိတ်ချလိုက်တတ်ပါတယ်။",
              "ငွေရှင်းပြီးလို့ wallet app က payment-complete deep link နဲ့ ပြန်ဖွင့်ပေးတဲ့အခါ app က အစကနေ cold-start ပြန်တက်လာပါတယ်။ အဲဒီအချိန် root layout ထဲက splash screen ဒါမှမဟုတ် promo banner logic က လက်ရှိဝင်လာတဲ့ route ကို မစစ်ဘဲ home tab ကို အလိုအလျောက် redirect လုပ်လိုက်မိရင် user က ငွေရှင်းပြီးကြောင်း screen ကို မမြင်ရဘဲ home screen ပြန်ရောက်သွားတတ်ပါတယ်။",
              "Startup navigation တွေမှာ deep-link route ဝင်နေရင် overwrite မလုပ်အောင် route-aware စစ်ဆေးပေးတာနဲ့ backend status polling ကို တွဲထားပေးရင် low-RAM ဖုန်းတွေမှာပါ ချောချောမွေ့မွေ့ အလုပ်လုပ်ပါတယ်။",
            ],
          },
          {
            heading: "Payout Snapshot နဲ့ Cancellation Lock ကို Atomic ဖြစ်အောင် ချုပ်ထားခြင်း",
            paragraphs: [
              "Partner merchant ဒါမှမဟုတ် hotel တွေကို ငွေပြန်ရှင်းပေးရတဲ့ marketplace တွေမှာ ဧည့်သည်ဆီက ငွေကောက်ပြီးတဲ့အခါ commission၊ promotion discount နဲ့ net payout စာရင်းကို payment confirm ဖြစ်တဲ့ transaction တစ်ခုတည်းထဲမှာ immutable snapshot အနေနဲ့ သိမ်းထားသင့်ပါတယ်။ နောက်ရက်သတ္တပတ်တွေကျမှ ပြန်တွက်ရင် commission rate ဒါမှမဟုတ် promo rule တွေ ပြောင်းသွားလို့ စာရင်းကွဲတတ်ပါတယ်။",
              "အလားတူပဲ booking cancel လုပ်တဲ့ flow နဲ့ payout batch ဖွဲ့တဲ့ flow ကို database transaction တစ်ခုတည်းမှာ atomic condition နဲ့ ထိန်းထားပေးမှ partner ကို ငွေလွှဲမိပြီး ဧည့်သည်ကိုပါ refund ပြန်ပေးမိတဲ့ race condition ကို ရှောင်ရှားနိုင်မှာ ဖြစ်ပါတယ်။",
            ],
            table: {
              headers: ["ဖြစ်တတ်တဲ့ ပြဿနာ", "ဖြစ်လာနိုင်တဲ့ အကျိုးဆက်", "ကာကွယ်နိုင်တဲ့ ဒီဇိုင်း"],
              rows: [
                [
                  "Duplicate Webhook",
                  "နှစ်ခါ confirm ဖြစ်ခြင်း / Email ထပ်ပို့မိခြင်း",
                  "Unique external tx ID + row-level lock",
                ],
                [
                  "59th-Minute Expiry Race",
                  "Expire ဖြစ်ပြီးသား booking အတွက် ငွေဝင်လာခြင်း",
                  "In-flight attempt guard + gateway status query",
                ],
                [
                  "Mobile Cold-Start Kill",
                  "Payment-result screen ပျောက်ပြီး Home ပြန်ရောက်ခြင်း",
                  "Route-aware startup hook + server status poll",
                ],
                [
                  "Cancel vs. Payout Batch",
                  "Partner ကို ငွေလွှဲမိပြီး ဧည့်သည်ကိုပါ Refund ပြန်ပေးမိခြင်း",
                  "Cancellation transaction ထဲမှာ atomic batch-lock check",
                ],
              ],
            },
          },
        ],
      },
    },
  },
];
