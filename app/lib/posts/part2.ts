import type { BlogPost } from "./types";

export const postsPart2: BlogPost[] = [
  {
    slug: "why-your-database-slows-down-at-100k-rows",
    date: "2026-10-05",
    category: "Backend",
    tags: ["PostgreSQL", "Performance", "Indexing", "System Design"],
    content: {
      en: {
        title:
          "Why Your Database Slows Down at 100k Rows: B-Tree Indexes, N+1 Queries & Connection Pool Exhaustion",
        excerpt:
          "Every backend feels instant on localhost with 50 seed rows. Then real users arrive, tables cross 100,000 rows, and suddenly dashboards take four seconds to load. Here is how to diagnose and fix the three quiet bottlenecks before they page you.",
        readTime: "10 min read",
        sections: [
          {
            heading: "Why localhost speed lies to every engineering team",
            paragraphs: [
              "When you launch a fresh backend, almost every query responds in under 15 milliseconds. With a few hundred test rows sitting comfortably inside PostgreSQL's shared memory buffers, even a full sequential table scan or an accidental N+1 loop looks completely harmless.",
              "Fast-forward six months. A few dozen businesses are actively recording daily transactions, orders, check-ins, and audit logs. Your core tables pass 100,000 rows, then half a million. Suddenly, the exact same dashboard page that loaded in 80 milliseconds now takes three seconds — and during busy morning hours, API requests start timing out altogether.",
              "In most production incidents I have debugged, the culprit is rarely that PostgreSQL itself is too small. Almost always, the slowdown comes from three predictable places: misaligned B-tree index column order, deep OFFSET pagination or hidden N+1 ORM queries, and unmanaged database connection pools.",
            ],
            diagram: {
              id: "db-index-pool",
              caption:
                "Bounding connection pools through a transaction pooler, eliminating N+1 queries, and matching composite B-tree index column order keeps latency flat as tables grow.",
            },
          },
          {
            heading: "Composite B-tree column order: the equality-then-sort rule",
            paragraphs: [
              "Adding an index is easy, yet creating the wrong index can leave your query just as slow while making writes heavier. A B-tree index is sorted lexicographically from left to right — very much like a printed phone book sorted by last name, then first name.",
              "If your dashboard queries active orders sorted by newest first — filtering by status = 'ACTIVE' and ordering by created_at DESC — an index on (created_at DESC, status) forces PostgreSQL to scan through irrelevant statuses just to find matching rows. Flipping the index to (status, created_at DESC) puts all matching rows right next to each other already sorted in the exact order your query wants.",
              "A reliable rule of thumb for composite B-tree indexes is putting equality predicates first, sort columns next, and range filters last. Whenever a query feels slower than expected, running EXPLAIN (ANALYZE, BUFFERS) on a realistic dataset immediately shows whether PostgreSQL chose an Index Scan or fell back to a Sequential Scan.",
            ],
            bullets: [
              "Lead composite indexes with high-selectivity equality columns (like tenant or account ID, then status).",
              "Match the sort direction (ASC / DESC) on your trailing timestamp column so PostgreSQL can avoid an in-memory sort step.",
              "Watch out for functions wrapped around indexed columns in WHERE clauses — expressions like LOWER(email) or DATE(created_at) silently disable a plain B-tree index unless you create a matching functional index or rewrite the predicate as a UTC range.",
            ],
          },
          {
            heading: "Deep OFFSET pagination and hidden N+1 ORM loops",
            paragraphs: [
              "Traditional page-number pagination (LIMIT 20 OFFSET 40000) looks innocent in small tables, but PostgreSQL still has to read and discard 40,000 rows before returning the 20 rows you asked for. As users click deeper into transaction history or as export workers paginate through a table, every subsequent page gets linearly slower.",
              "Switching infinite feeds, mobile lists, and background batch jobs to keyset (cursor) pagination — filtering with WHERE (created_at, id) < ($cursorDate, $cursorId) — keeps page 500 just as fast as page 1 because PostgreSQL jumps directly to the cursor inside the B-tree index.",
              "The second silent killer is the ORM N+1 query. Loading 50 orders in one query and then running a helper inside a loop that fetches each customer's profile or latest payment fires 51 separate round-trips to the database. Even if each query takes 2 milliseconds, network latency and connection contention add up quickly. Eager-loading relations with batched IN queries or explicit joins collapses 51 round-trips back down to one or two.",
            ],
          },
          {
            heading: "Connection pool exhaustion: why scaling containers can make DBs slower",
            paragraphs: [
              "When an API feels slow under morning peak traffic, the first reflex is often scaling from 2 containers to 8. Surprisingly, that can actually crash PostgreSQL faster.",
              "Each PostgreSQL connection consumes dedicated memory and OS process overhead. If each API container opens a default pool of 20 connections, 8 containers plus 4 background workers suddenly demand 240 simultaneous connections — hitting PostgreSQL's max_connections limit and causing connection-timeout cascades across every endpoint.",
              "Putting a lightweight transaction-mode connection pooler (like PgBouncer) in front of PostgreSQL, keeping each app instance's pool conservatively sized, and setting a sensible statement_timeout prevents one slow query or traffic burst from starving the rest of your platform.",
            ],
            table: {
              headers: ["Bottleneck", "Early Symptom", "High-Leverage Fix"],
              rows: [
                [
                  "Wrong Index Order",
                  "EXPLAIN shows Seq Scan or Sort on large tables",
                  "Composite B-tree: (equality cols, sort col DESC)",
                ],
                [
                  "Deep OFFSET",
                  "Later pages & exports slow down linearly",
                  "Keyset / cursor pagination using (created_at, id)",
                ],
                [
                  "ORM N+1 Loops",
                  "High DB QPS from a single list endpoint",
                  "Batched IN queries, joins, or dataloader pattern",
                ],
                [
                  "Pool Exhaustion",
                  "Timeouts right after scaling up containers",
                  "Transaction pooler + bounded per-instance pools",
                ],
              ],
            },
            callout: {
              label: "Quick diagnostic habit",
              body: "Enable slow-query logging (for example queries above 200ms) in staging and production early. Seeing your top five slowest queries each week prevents small regressions from turning into sudden outages.",
            },
          },
        ],
      },
      my: {
        title:
          "Row တစ်သိန်းကျော်လာတာနဲ့ Database ဘာကြောင့် နှေးသွားတတ်လဲ — B-Tree Index၊ N+1 Query နဲ့ Connection Pool ပြဿနာများ",
        excerpt:
          "Localhost မှာ seed data ၅၀ လောက်နဲ့ စမ်းတုန်းက အရမ်းမြန်နေတဲ့ backend က production မှာ row တစ်သိန်းကျော်လာတာနဲ့ dashboard တွေ ၃–၄ စက္ကန့်ကြာသွားတတ်ပါတယ်။ အဖြစ်အများဆုံး bottleneck ၃ ခုကို ဘယ်လိုရှာဖွေပြင်ဆင်သင့်လဲဆိုတာ အသေးစိတ် မျှဝေထားပါတယ်။",
        readTime: "၁၀ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "Localhost မှာ မြန်နေတာက ဘာကြောင့် လှည့်စားတတ်တာလဲ",
            paragraphs: [
              "Backend အသစ်တစ်ခု စရေးချိန်မှာ query တိုင်းလိုလိုက ၁၅ millisecond အောက်နဲ့ ပြန်လာတတ်ပါတယ်။ Test row ရာဂဏန်းလောက်က PostgreSQL ရဲ့ memory buffer ထဲမှာ အကုန်ဆံ့နေတဲ့အတွက် full table scan ဖြစ်နေတာပဲဖြစ်ဖြစ်၊ N+1 loop ဖြစ်နေတာပဲဖြစ်ဖြစ် အားလုံး မြန်နေသလို ထင်ရပါတယ်။",
              "၆ လလောက်ကြာပြီး တကယ့် business တွေ နေ့စဉ် transaction တွေ၊ order တွေ၊ check-in တွေနဲ့ log တွေ ဆက်တိုက်ထည့်လာတဲ့အခါ အဓိက table တွေက row တစ်သိန်း၊ ငါးသိန်း ကျော်လာပါတယ်။ အဲဒီအချိန်မှာ အရင်က 80ms နဲ့ တက်တဲ့ dashboard က ၃–၄ စက္ကန့်ကြာလာပြီး မနက်ပိုင်း traffic များတဲ့အချိန်တွေမှာ API timeout တွေပါ စတက်လာတတ်ပါတယ်။",
              "Production မှာ ကြုံရတဲ့ database နှေးတဲ့ ပြဿနာအများစုက server spec သေးလို့ထက် အဓိကအကြောင်းရင်း ၃ ခုကြောင့် ဖြစ်တာများပါတယ် — B-tree index column အစီအစဉ် မကိုက်တာ၊ deep OFFSET pagination နဲ့ ORM N+1 query တွေ ရှိနေတာ၊ ပြီးတော့ connection pool ကို စနစ်တကျ မထိန်းထားတာတွေ ဖြစ်ပါတယ်။",
            ],
            diagram: {
              id: "db-index-pool",
              caption:
                "Transaction pooler နဲ့ connection pool ကို ထိန်းသိမ်းခြင်း၊ N+1 query တွေ ဖယ်ရှားခြင်းနဲ့ composite B-tree index column အစီအစဉ် မှန်ကန်ခြင်းက table ကြီးလာလည်း latency ငြိမ်နေအောင် ကူညီပေးပုံ။",
            },
          },
          {
            heading: "Composite B-Tree Index Column အစီအစဉ် — Equality ပြီးမှ Sort",
            paragraphs: [
              "Index တင်လိုက်ရုံနဲ့ query အမြဲမြန်သွားတာ မဟုတ်ပါဘူး။ Column အစီအစဉ် မကိုက်တဲ့ index က query ကို သိပ်မမြန်စေဘဲ write လုပ်တိုင်း overhead ပိုများစေတတ်ပါတယ်။ B-tree index က ဘယ်ဘက်ကနေ ညာဘက်ကို အစဉ်လိုက် စီထားတာဖြစ်လို့ ဖုန်းစာအုပ်မှာ မျိုးရိုးနာမည် အရင်စီပြီးမှ နာမည်စီထားတာနဲ့ တူပါတယ်။",
              "ဥပမာ status = 'ACTIVE' ကို စစ်ပြီး created_at DESC နဲ့ စီထုတ်တဲ့ query အတွက် (created_at DESC, status) ဆိုပြီး index တင်ထားရင် PostgreSQL က မဆိုင်တဲ့ status တွေကိုပါ လိုက်ကျော်ဖတ်နေရပါတယ်။ အဲဒီအစား (status, created_at DESC) လို့ အစီအစဉ်ပြောင်းတင်လိုက်ရင် ACTIVE row တွေအားလုံးက အစီအစဉ်တကျ တစ်စုတည်း ရှိနေပြီးသား ဖြစ်သွားပါတယ်။",
              "အခြေခံ rule အနေနဲ့ composite B-tree index မှာ equality filter column တွေကို ရှေ့ဆုံးထားပြီး sort column ကို နောက်ကထားတာ အထိရောက်ဆုံးပါ။ Query တစ်ခု နှေးနေတယ်ထင်ရင် EXPLAIN (ANALYZE, BUFFERS) နဲ့ စစ်ကြည့်လိုက်တာက Index Scan သုံးလား၊ Sequential Scan ကျနေလားဆိုတာ ချက်ချင်းမြင်စေပါတယ်။",
            ],
            bullets: [
              "Composite index ရဲ့ ရှေ့ဆုံးမှာ tenant / account ID နဲ့ status လို equality filter column တွေကို အရင်ထားသင့်ပါတယ်။",
              "Sort direction (ASC / DESC) ကို query ထဲကအတိုင်း ကိုက်ညီအောင် ထားပေးရင် memory ထဲမှာ ထပ်စီရတဲ့ step ကို ရှောင်နိုင်ပါတယ်။",
              "WHERE clause ထဲမှာ indexed column ကို LOWER(email) ဒါမှမဟုတ် DATE(created_at) လို function နဲ့ အုပ်လိုက်ရင် ပုံမှန် B-tree index အလုပ်မလုပ်တော့တတ်လို့ range query ပြောင်းရေးတာ (သို့မဟုတ် functional index တင်တာ) ပိုကောင်းပါတယ်။",
            ],
          },
          {
            heading: "Deep OFFSET Pagination နဲ့ မမြင်ရတဲ့ ORM N+1 Loop များ",
            paragraphs: [
              "Page number pagination (LIMIT 20 OFFSET 40000) က table သေးသေးမှာ အဆင်ပြေပေမဲ့ PostgreSQL က row ၂၀ ပဲ ပြန်ပေးဖို့အတွက် ရှေ့က row ၄၀,၀၀၀ ကို အရင်ဖတ်ပြီး လွှင့်ပစ်နေရပါတယ်။ အဲဒါကြောင့် နောက်ပိုင်း page တွေ ရောက်လေလေ၊ export job တွေ run လေလေ ပိုနှေးလာတတ်ပါတယ်။",
              "Mobile list တွေ၊ infinite scroll တွေနဲ့ background batch job တွေအတွက် keyset (cursor) pagination — WHERE (created_at, id) < ($cursorDate, $cursorId) — ကို ပြောင်းသုံးလိုက်ရင် PostgreSQL က B-tree index ထဲက cursor နေရာကို တိုက်ရိုက်ခုန်သွားနိုင်လို့ page 500 ကလည်း page 1 လိုပဲ မြန်နေပါတယ်။",
              "နောက်ထပ် သတိထားရမှာက ORM N+1 query ပါ။ Order ၅၀ ကို query တစ်ကြောင်းနဲ့ ဆွဲထုတ်ပြီး loop ထဲမှာ customer profile ဒါမှမဟုတ် payment detail ကို တစ်ခုချင်း ထပ်ဆွဲမိရင် database ဆီ round-trip ၅၁ ခါ ဖြစ်သွားပါတယ်။ Batched IN query ဒါမှမဟုတ် join နဲ့ တစ်ခါတည်း ဆွဲထုတ်လိုက်ရင် round-trip ၁–၂ ခါတည်းနဲ့ ပြီးသွားပါတယ်။",
            ],
          },
          {
            heading: "Connection Pool Exhaustion — Container တိုးလိုက်မှ DB ပိုနှေးသွားရတဲ့ အကြောင်းရင်း",
            paragraphs: [
              "မနက်ပိုင်း traffic များလို့ API နှေးလာတဲ့အခါ container ၂ ခုကနေ ၈ ခုအထိ ချက်ချင်း scale တင်လိုက်မိတတ်ပါတယ်။ ဒါပေမဲ့ connection pool ကို မထိန်းထားရင် အဲဒီလို scale တင်လိုက်တာက PostgreSQL ကို ပိုမြန်မြန် ကျသွားစေနိုင်ပါတယ်။",
              "PostgreSQL connection တစ်ခုချင်းစီက memory နဲ့ OS process overhead ယူပါတယ်။ API container တစ်ခုက default connection ၂၀ ဖွင့်ထားရင် container ၈ ခုနဲ့ worker ၄ ခုပေါင်းလိုက်တဲ့အခါ connection ၂၄၀ တစ်ပြိုင်နက် တောင်းလာပြီး max_connections ပြည့်ကာ endpoint အားလုံး timeout ဖြစ်ကုန်တတ်ပါတယ်။",
              "PostgreSQL အရှေ့မှာ PgBouncer လို transaction-mode connection pooler တစ်ခု ထားပေးတာ၊ app instance တစ်ခုချင်းစီရဲ့ pool size ကို သင့်တင့်အောင် ကန့်သတ်ထားတာနဲ့ statement_timeout သတ်မှတ်ထားတာတွေက traffic burst ဝင်လာချိန်မှာ database ကို တည်ငြိမ်နေစေပါတယ်။",
            ],
            table: {
              headers: ["Bottleneck", "သတိထားမိနိုင်တဲ့ လက္ခဏာ", "ထိရောက်တဲ့ ဖြေရှင်းနည်း"],
              rows: [
                [
                  "Index အစီအစဉ် မကိုက်ခြင်း",
                  "EXPLAIN မှာ Seq Scan / Sort ပေါ်နေခြင်း",
                  "Composite B-tree: (equality cols, sort col DESC)",
                ],
                [
                  "Deep OFFSET",
                  "နောက်ပိုင်း page တွေနဲ့ export တွေ တဖြည်းဖြည်း နှေးလာခြင်း",
                  "(created_at, id) သုံးတဲ့ Keyset / cursor pagination",
                ],
                [
                  "ORM N+1 Loop",
                  "List endpoint တစ်ခုတည်းက DB query အများကြီး ထွက်နေခြင်း",
                  "Batched IN query, join, သို့မဟုတ် dataloader",
                ],
                [
                  "Pool Exhaustion",
                  "Container scale တင်ပြီးမှ DB timeout တွေ ပိုတက်လာခြင်း",
                  "Transaction pooler + bounded per-instance pool",
                ],
              ],
            },
            callout: {
              label: "ကြိုတင်စောင့်ကြည့်ဖို့ အလေ့အကျင့်",
              body: "Staging နဲ့ Production မှာ 200ms ထက် ကျော်တဲ့ slow query တွေကို log ဖမ်းထားသင့်ပါတယ်။ အပတ်စဉ် အနှေးဆုံး query ၅ ခုကို ပုံမှန်စစ်ပေးနေရင် outage ကြီးကြီးမားမား မဖြစ်ခင် ကြိုတင်ပြင်ဆင်နိုင်ပါတယ်။",
            },
          },
        ],
      },
    },
  },
  {
    slug: "the-invisible-cost-of-new-date-half-hour-timezones",
    date: "2026-09-22",
    category: "System Design",
    tags: ["Timezones", "Cron Jobs", "PostgreSQL", "Backend"],
    content: {
      en: {
        title:
          "The Invisible Cost of new Date(): How Half-Hour Timezones (UTC+6:30) Break Revenue Reports & Cron Jobs",
        excerpt:
          "Storing timestamps in UTC is standard advice — yet off-by-one-day bugs still slip into production constantly when your business operates in a half-hour offset like Myanmar Time (UTC+6:30). Here is how explicit calendar boundaries and idempotent scheduled jobs keep numbers exact.",
        readTime: "9 min read",
        sections: [
          {
            heading: "Why storing UTC does not automatically save you from date bugs",
            paragraphs: [
              "Almost every backend developer learns early to store timestamps in UTC. That solves server-clock drift, yet it does not solve business-calendar drift — especially if your users live in a non-UTC timezone with a half-hour offset like Asia/Yangon (UTC+6:30).",
              "Here is why it trips teams up so frequently: midnight in Yangon (00:00 UTC+6:30) is actually 17:30 UTC the previous evening. If a sales dashboard aggregates today's revenue using PostgreSQL's DATE(created_at) in UTC, every transaction made between 12:00 AM and 6:30 AM Yangon time quietly lands in yesterday's report. Meanwhile, a membership scheduled to expire at local midnight might expire six and a half hours early or late depending on which service checked it.",
              "Because the server clock in Docker containers defaults to UTC while a developer's laptop runs in local time, these bugs often pass manual testing on a laptop and only show up in production after 6:30 PM or midnight local time.",
            ],
            diagram: {
              id: "timezone-cron-pipeline",
              caption:
                "Local business calendar cutoffs are converted through one explicit timezone value object before querying UTC storage or triggering distributed scheduled jobs.",
            },
          },
          {
            heading: "Separating moments in time from civil calendar dates",
            paragraphs: [
              "Most timezone bugs disappear once you separate two concepts that look identical in JavaScript but mean very different things in business domains: an instant in time versus a civil calendar date.",
              "An instant in time — like when a payment was captured (paid_at) or when a user checked in (checked_in_at) — genuinely happened at a specific global moment and belongs in a TIMESTAMPTZ column stored in UTC. A civil calendar date — like a hotel check-in date, a membership start date, or a person's birthday — has no clock time and should never shift just because a browser or server changed timezone.",
              "Storing civil dates as pure DATE values (YYYY-MM-DD) instead of midnight timestamps eliminates an entire class of off-by-one-day bugs where a browser in one offset renders March 10 as March 9.",
            ],
            bullets: [
              "Use TIMESTAMPTZ (UTC) for historical instants: created_at, paid_at, checked_in_at, webhook_received_at.",
              "Use pure calendar DATE values (YYYY-MM-DD) for clockless business dates: check_in_date, package_start_date, invoice_date.",
              "Encapsulate local start-of-day and end-of-day UTC conversions inside one tested BusinessDate helper using an explicit IANA zone (like Asia/Yangon) instead of scattering manual +6.5 hour math across files.",
            ],
          },
          {
            heading: "The midnight cutoff and inclusive duration off-by-one",
            paragraphs: [
              "Another subtle source of customer support tickets is inclusive vs. exclusive date math. When a customer buys a 30-day package starting on May 1, does it expire at 23:59:59 on May 30 or May 31? If the mobile app calculates duration using end - start while the backend cron checks strictly less than today's UTC cutoff, the app can display 1 day remaining while the check-in scanner rejects the member as expired.",
              "Centralizing start-of-day, end-of-day, and remaining-days math in one pure, unit-tested domain module — and explicitly testing 23:59:59 local time alongside 00:00:01 local time — ensures web, mobile, and background jobs always agree on the exact same cutoff.",
            ],
          },
          {
            heading: "Running scheduled jobs safely across multiple server instances",
            paragraphs: [
              "Once your backend runs two or more containers behind a load balancer, a plain in-process cron schedule fires on every container at the exact same second. Suddenly, daily expiry reminders get sent twice, and end-of-day accounting rollups race against each other.",
              "Making scheduled jobs production-safe comes down to three habits: acquire a short distributed lock (using Redis or PostgreSQL advisory locks) so only one instance executes each tick, process records in bounded batches instead of loading tens of thousands of rows into memory, and design every job to be idempotent so re-running it after a mid-batch crash produces the exact same final state.",
            ],
            callout: {
              label: "Idempotency check for cron jobs",
              body: "Before deploying any scheduled job, ask what happens if the container restarts halfway through and the job runs again five minutes later. If any user could receive a duplicate charge or duplicate notification, record an explicit processed state marker per item.",
            },
          },
        ],
      },
      my: {
        title:
          "new Date() ရဲ့ မမြင်ရတဲ့ ထောင်ချောက် — UTC+6:30 လို Half-Hour Timezone တွေက Revenue Report နဲ့ Cron Job တွေကို ဘယ်လိုလွဲစေတတ်လဲ",
        excerpt:
          "Database ထဲမှာ UTC နဲ့ သိမ်းထားပေမဲ့ မြန်မာအချိန် (UTC+6:30) လို half-hour offset ရှိတဲ့ timezone မှာ business rule တွေ အလုပ်လုပ်တဲ့အခါ တစ်ရက်လွဲတဲ့ report တွေ၊ စောပြီး expire ဖြစ်သွားတဲ့ package တွေ မဖြစ်အောင် ဘယ်လိုဒီဇိုင်းဆွဲသင့်လဲဆိုတာ မျှဝေထားပါတယ်။",
        readTime: "၉ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "UTC နဲ့ သိမ်းထားရုံနဲ့ Date Bug တွေ ဘာကြောင့် မပျောက်သွားတာလဲ",
            paragraphs: [
              "Backend developer တိုင်းလိုလိုက timestamp တွေကို UTC နဲ့ သိမ်းရမယ်ဆိုတာ သိကြပါတယ်။ ဒါက server clock မတူတာကို ရှင်းပေးနိုင်ပေမဲ့ Asia/Yangon (UTC+6:30) လို half-hour offset ရှိတဲ့ local calendar day နဲ့ အလုပ်လုပ်တဲ့ business rule တွေမှာတော့ off-by-one-day bug တွေ ကျန်နေတတ်ပါတယ်။",
              "ဥပမာ ရန်ကုန်အချိန် ညသန်းခေါင် 00:00 ဆိုတာ UTC အရ ရှေ့တစ်ရက် ညနေ 17:30 ဖြစ်ပါတယ်။ Sales report တစ်ခုက PostgreSQL မှာ UTC အတိုင်း DATE(created_at) နဲ့ စုပေါင်းတွက်လိုက်မိရင် မြန်မာအချိန် ည ၁၂ နာရီကနေ မနက် ၆ နာရီခွဲကြား ရောင်းထားတဲ့ စာရင်းတွေအားလုံး မနေ့က report ထဲ ရောက်သွားတတ်ပါတယ်။ Membership expiry တွေမှာလည်း service တစ်ခုက UTC နဲ့ စစ်ပြီး နောက်တစ်ခုက local midnight နဲ့ စစ်မိရင် ၆ နာရီခွဲ စောပြီး ဒါမှမဟုတ် နောက်ကျပြီး expire ဖြစ်သွားတတ်ပါတယ်။",
              "Docker container ထဲက server clock က UTC ဖြစ်နေပြီး developer ရဲ့ laptop က local timezone ဖြစ်နေတာကြောင့် ဒီလို bug တွေက local မှာ စမ်းတုန်းက မပေါ်ဘဲ production ရောက်မှ ညနေ ၆ နာရီခွဲနောက်ပိုင်း ဒါမှမဟုတ် သန်းခေါင်ကျော်မှာ ပေါ်လာတတ်ပါတယ်။",
            ],
            diagram: {
              id: "timezone-cron-pipeline",
              caption:
                "Local business calendar cutoff ကို Explicit Timezone Value Object တစ်ခုတည်းကနေ UTC boundary ပြောင်းပြီး Distributed Lock ပါတဲ့ Idempotent Cron Job နဲ့ ချိတ်ဆက်ပုံ။",
            },
          },
          {
            heading: "အချိန်အတိအကျ (Instant) နဲ့ ရက်စွဲသက်သက် (Civil Date) ကို ခွဲခြားသိမ်းဆည်းခြင်း",
            paragraphs: [
              "JavaScript မှာ အားလုံးကို Date object တစ်မျိုးတည်းနဲ့ ကိုင်တွယ်လေ့ရှိပေမဲ့ business domain ထဲမှာတော့ အချိန်အတိအကျ (instant in time) နဲ့ ရက်စွဲသက်သက် (civil calendar date) က လုံးဝမတူပါဘူး။",
              "Payment ဝင်သွားတဲ့အချိန် (paid_at) ဒါမှမဟုတ် member check-in ဝင်တဲ့အချိန် (checked_in_at) လို ဖြစ်ပျက်သွားတဲ့ အခိုက်အတန့်တွေကို TIMESTAMPTZ (UTC) နဲ့ သိမ်းတာ မှန်ကန်ပါတယ်။ ဒါပေမဲ့ hotel check-in date၊ package စတင်ရက် ဒါမှမဟုတ် မွေးနေ့လို နာရီမပါတဲ့ ရက်စွဲသက်သက်တွေကတော့ ဘယ် timezone က ကြည့်ကြည့် ရက်စွဲမပြောင်းသင့်ပါဘူး။",
              "အဲဒီလို civil date တွေကို midnight timestamp အစား pure DATE (YYYY-MM-DD) အနေနဲ့ သိမ်းထားလိုက်ရင် browser timezone ပြောင်းသွားလို့ မတ်လ ၁၀ ရက်နေ့က မတ်လ ၉ ရက်နေ့ ပြသွားတာမျိုးကို အပြီးတိုင် ကာကွယ်နိုင်ပါတယ်။",
            ],
            bullets: [
              "ဖြစ်ပျက်သွားတဲ့ အချိန်အတိအကျတွေ (created_at, paid_at, checked_in_at) အတွက် TIMESTAMPTZ (UTC) ကို သုံးသင့်ပါတယ်။",
              "နာရီမပါတဲ့ business ရက်စွဲတွေ (check_in_date, package_start_date) အတွက် pure DATE (YYYY-MM-DD) ကို သုံးတာ ပိုရှင်းလင်းပါတယ်။",
              "File တိုင်းမှာ +6.5 နာရီ လိုက်ပေါင်းနေမယ့်အစား explicit IANA timezone (ဥပမာ Asia/Yangon) သုံးထားတဲ့ BusinessDate helper တစ်ခုတည်းထဲမှာ start-of-day / end-of-day conversion တွေကို စုထားသင့်ပါတယ်။",
            ],
          },
          {
            heading: "Midnight Cutoff နဲ့ Duration တစ်ရက်လွဲတတ်တဲ့ ပြဿနာ",
            paragraphs: [
              "Customer support ticket တွေ တက်စေတတ်တဲ့ နောက်ထပ်အချက်တစ်ခုက inclusive နဲ့ exclusive date တွက်ချက်ပုံ မတူတာပါ။ ဥပမာ မေလ ၁ ရက်နေ့မှာ ၃၀ ရက်စာ package ဝယ်လိုက်ရင် မေလ ၃၀ ရက် ည 11:59:59 မှာ ကုန်မှာလား၊ မေလ ၃၁ မှာ ကုန်မှာလားဆိုတာ frontend၊ mobile နဲ့ backend cron သုံးခုလုံး တစ်သားတည်း ဖြစ်နေဖို့ လိုပါတယ်။",
              "Start-of-day၊ end-of-day နဲ့ remaining-days logic အားလုံးကို pure unit-tested domain module တစ်ခုတည်းထဲ ထားပြီး local time 23:59:59 နဲ့ 00:00:01 boundary တွေကို unit test နဲ့ သေချာစစ်ထားရင် app မှာ ၁ ရက်ကျန်သေးတယ်ပြပြီး check-in မှာ expire ဖြစ်နေတာမျိုး မကြုံရတော့ပါဘူး။",
            ],
          },
          {
            heading: "Server Instance အများကြီးမှာ Scheduled Job တွေ နှစ်ခါမrunအောင် ထိန်းသိမ်းခြင်း",
            paragraphs: [
              "Backend ကို load balancer အောက်မှာ container ၂ ခုနဲ့အထက် run လိုက်တဲ့အခါ in-process cron schedule တွေက container တိုင်းမှာ စက္ကန့်တစ်ခုတည်း ပြိုင်တူ run ပြီး reminder နှစ်စောင်ပို့မိတာ၊ daily summary နှစ်ခါတွက်မိတာမျိုး ဖြစ်တတ်ပါတယ်။",
              "ဒါကို စိတ်ချရအောင် Redis (သို့မဟုတ် PostgreSQL advisory lock) သုံးပြီး instance တစ်ခုတည်းပဲ run ခွင့်ပေးတဲ့ distributed lock ထားတာ၊ row တွေအများကြီးကို memory ထဲ တစ်ခါတည်း မဆွဲဘဲ batch အလိုက် ခွဲလုပ်တာနဲ့ server restart ကျလို့ ပြန် run ရင်လည်း ရလဒ်တူနေမယ့် idempotent ဒီဇိုင်းဆွဲထားတာတွေက အများကြီး စိတ်ချရစေပါတယ်။",
            ],
            callout: {
              label: "Cron Job စစ်ဆေးရန် အချက်",
              body: "Scheduled job တစ်ခု deploy မလုပ်ခင် တစ်ဝက်လောက်မှာ server restart ကျပြီး ၅ မိနစ်နေလို့ ပြန် run ရင် customer တစ်ယောက်ယောက်ဆီ notification နှစ်ခါရောက်သွားမလားဆိုတာ ပြန်စစ်ကြည့်သင့်ပါတယ်။ ဖြစ်နိုင်ခြေရှိရင် processed state marker ထည့်ပေးထားတာ ပိုလုံခြုံပါတယ်။",
            },
          },
        ],
      },
    },
  },
];
