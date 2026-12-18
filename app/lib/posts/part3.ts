import type { BlogPost } from "./types";

export const postsPart3: BlogPost[] = [
  {
    slug: "when-microservices-hurt-modular-monolith-vs-event-driven",
    date: "2026-08-22",
    category: "Architecture",
    tags: ["Kafka", "RabbitMQ", "Event-Driven", "Microservices"],
    content: {
      en: {
        title:
          "When Microservices Hurt More Than They Help: Modular Monolith vs. Event-Driven Systems",
        excerpt:
          "Splitting a small team's backend into ten microservices too early turns simple function calls into distributed failure modes. Here is how to start with a modular monolith, when message brokers actually earn their keep, and how the Transactional Outbox keeps Kafka and RabbitMQ reliable.",
        readTime: "10 min read",
        sections: [
          {
            heading: "The hidden tax of premature microservices",
            paragraphs: [
              "Microservices look impressively clean on conference slides: small independent boxes, separate databases, neat arrows between them. Yet for a team of three to ten engineers shipping a fast-moving product, splitting every domain into its own network service on day one often cuts delivery speed in half.",
              "A single feature change that used to be one atomic database transaction and one pull request suddenly requires coordinating schema migrations across three repositories, versioning REST or gRPC contracts, tracing partial failures across distributed logs, and maintaining ten CI/CD pipelines.",
              "Starting with a well-structured modular monolith — where domains live in isolated folders with clear interfaces and zero cross-module table joins, while still deploying as one unit — gives you 90% of the organizational clarity with almost none of the distributed-systems overhead. You can still extract a hot service later once actual traffic or team size justifies the network boundary.",
            ],
          },
          {
            heading: "When async messaging genuinely earns its keep",
            paragraphs: [
              "Even inside a modular monolith, doing everything synchronously inside one HTTP request eventually hurts user experience. If saving an order also waits for warehouse sync, analytics aggregation, PDF generation, and push notifications before returning 200 OK, one slow downstream dependency makes your core checkout feel broken.",
              "Introducing a message broker decouples the critical user write from slower side effects. The API commits the primary state change, publishes a domain event, and returns immediately while independent workers handle reporting, inventory sync, and notifications asynchronously.",
            ],
          },
          {
            heading: "Solving the dual-write problem with the Transactional Outbox",
            paragraphs: [
              "The moment you introduce a message broker, you run into the dual-write problem. Suppose your service commits a stock transfer to PostgreSQL and then calls broker.publish(). If the container restarts or the network blips in the millisecond between those two lines, PostgreSQL has the new state, yet downstream consumers never receive the event.",
              "The Transactional Outbox pattern closes that gap reliably. Instead of publishing straight to the broker during the HTTP request, your service writes the domain change AND inserts an outbox event row inside the exact same PostgreSQL transaction. Either both commit together, or both roll back together.",
              "A lightweight relay worker (or change-data-capture pipeline) polls unpublished outbox rows, pushes them to Kafka or RabbitMQ, and marks them published once acknowledged. Because delivery is at-least-once, every consumer is designed to be idempotent — recording processed event IDs so a redelivered message never double-counts revenue or inventory.",
            ],
            diagram: {
              id: "event-driven-outbox",
              caption:
                "Writing the domain change and outbox event in one atomic database transaction eliminates dual-write drift, while idempotent consumers and a DLQ handle retries safely.",
            },
            bullets: [
              "Design every consumer for at-least-once delivery using unique processed-event tracking or naturally idempotent upserts.",
              "Always pair retries with exponential backoff and a Dead-Letter Queue (DLQ) so one malformed payload never blocks healthy traffic behind it.",
              "Attach a correlation ID to every event envelope so tracing one user request across HTTP logs and async workers takes seconds instead of hours.",
            ],
          },
          {
            heading: "Choosing between RabbitMQ and Kafka without the hype",
            paragraphs: [
              "Both RabbitMQ and Apache Kafka are reliable tools, and choosing between them becomes straightforward once you focus on how consumers read messages. If your workload is mostly background task queues, flexible topic routing, per-message acknowledgments, and clean dead-letter exchanges, RabbitMQ stays lightweight and easy for a small team to operate.",
              "If you need high-throughput ordered event streams, multiple independent consumer groups reading the same history, or the ability to replay past events to rebuild a new analytics projection from scratch, Kafka's append-only commit log is built for exactly that.",
            ],
            table: {
              headers: ["Dimension", "RabbitMQ", "Apache Kafka"],
              rows: [
                [
                  "Core Model",
                  "Message queue with flexible routing exchanges",
                  "Distributed append-only commit log",
                ],
                [
                  "Retention",
                  "Removed once acknowledged by consumer",
                  "Retained by time/size; replayable by offset",
                ],
                [
                  "Best Fit",
                  "Background jobs, emails, task queues, routing",
                  "Audit streams, analytics pipelines, event replay",
                ],
                [
                  "Ops Overhead",
                  "Low — easy for small teams to run",
                  "Higher cluster & partition planning",
                ],
              ],
            },
            callout: {
              label: "Pragmatic progression",
              body: "A modular monolith with clean internal boundaries and a single message queue can comfortably power a serious production business for years. Split out a separate service only when independent scaling, language needs, or team autonomy truly demand it.",
            },
          },
        ],
      },
      my: {
        title:
          "Microservices တွေ အစောကြီးခွဲမိတဲ့အခါ ဘာကြောင့် ပိုနှေးသွားတတ်လဲ — Modular Monolith နဲ့ Event-Driven Architecture",
        excerpt:
          "Team သေးသေးနဲ့ project စကတည်းက microservice ၁၀ ခုလောက် ခွဲလိုက်မိရင် ရိုးရှင်းတဲ့ function call တွေက distributed failure တွေ ဖြစ်ကုန်တတ်ပါတယ်။ Modular Monolith နဲ့ ဘယ်လိုစသင့်လဲ၊ Message Broker တွေ ဘယ်အချိန်ထည့်သင့်လဲနဲ့ Transactional Outbox အကြောင်း အသေးစိတ် မျှဝေထားပါတယ်။",
        readTime: "၁၀ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "အစောကြီး Microservices ခွဲလိုက်တဲ့အခါ ကြုံရတတ်တဲ့ ဝန်ထုပ်ဝန်ပိုး",
            paragraphs: [
              "Architecture diagram ပေါ်မှာ Microservices တွေက သပ်သပ်ရပ်ရပ်နဲ့ အရမ်းလှပါတယ်။ Service တစ်ခုချင်းစီ သီးသန့် database နဲ့ ခွဲထားတာကို ကြည့်ရတာ အားရစရာကောင်းပါတယ်။ ဒါပေမဲ့ developer ၃ ယောက်ကနေ ၁၀ ယောက်လောက်ပဲရှိပြီး feature တွေ မြန်မြန်ထုတ်နေရတဲ့ team တစ်ခုအတွက် day-1 မှာ service ၁၀ ခုခွဲလိုက်တာက delivery speed ကို တစ်ဝက်လောက် ကျသွားစေတတ်ပါတယ်။",
              "အရင်က atomic database transaction တစ်ခုနဲ့ PR တစ်ခုတည်းပြီးသွားမယ့် feature တစ်ခုက repo ၃ ခုမှာ schema migration ညှိရတာ၊ REST / gRPC contract version ထိန်းရတာ၊ distributed log တွေ လိုက်ဆက်ကြည့်ရတာနဲ့ CI/CD pipeline ၁၀ ခု ထိန်းရတာမျိုး ဖြစ်လာပါတယ်။",
              "အဲဒီအစား Modular Monolith ပုံစံနဲ့ စတင်တာ ပိုထိရောက်ပါတယ်။ Codebase တစ်ခုတည်းအဖြစ် deploy လုပ်ပေမဲ့ domain တစ်ခုချင်းစီကို သီးသန့် module ခွဲထားပြီး interface တွေနဲ့ပဲ ချိတ်ဆက်ထားတဲ့အခါ distributed overhead မရှိဘဲ code တွေ သန့်ရှင်းနေပါတယ်။ နောင်တစ်ချိန် traffic ဒါမှမဟုတ် team အရွယ်အစား တကယ်ကြီးလာမှ လိုအပ်တဲ့ module ကို သီးသန့် service အဖြစ် ဆွဲထုတ်လို့ ရပါတယ်။",
            ],
          },
          {
            heading: "Async Message Broker တွေ တကယ်အသုံးဝင်လာတဲ့ အချိန်",
            paragraphs: [
              "Modular Monolith ထဲမှာတောင် အလုပ်အားလုံးကို HTTP request တစ်ခုတည်းထဲ တန်းစီလုပ်နေရင် user experience နှေးလာတတ်ပါတယ်။ Order တစ်ခုသိမ်းဖို့အတွက် warehouse sync၊ analytics report၊ PDF ထုတ်တာနဲ့ push notification ပို့တာအားလုံး ပြီးတဲ့အထိ စောင့်နေရရင် downstream service တစ်ခု ခဏနှေးသွားတာနဲ့ checkout တစ်ခုလုံး ထစ်သွားနိုင်ပါတယ်။",
              "Message broker တစ်ခု ကြားခံထည့်လိုက်တဲ့အခါ အဓိက database write ကိုပဲ ချက်ချင်းလုပ်ပြီး domain event ထုတ်ကာ user ဆီ response မြန်မြန်ပြန်ပေးနိုင်ပါတယ်။ ကျန်တဲ့ side effect တွေကိုတော့ background worker တွေက သူ့အရှိန်နဲ့သူ ဆက်လုပ်သွားနိုင်ပါတယ်။",
            ],
          },
          {
            heading: "Dual-Write ပြဿနာကို Transactional Outbox နဲ့ ဖြေရှင်းခြင်း",
            paragraphs: [
              "Message broker စသုံးတာနဲ့ အရင်ဆုံး ကြုံရတတ်တာက dual-write problem ပါ။ PostgreSQL ထဲမှာ stock transfer ကို commit လုပ်ပြီးမှ broker.publish() ကို ခေါ်တဲ့အခါ အဲဒီနှစ်ကြောင်းကြားမှာ server restart ကျသွားတာ ဒါမှမဟုတ် network ခဏပြတ်သွားတာ ဖြစ်ခဲ့ရင် database ထဲမှာ data ရှိနေပေမဲ့ downstream consumer တွေဆီ event မရောက်တော့ပါဘူး။",
              "Transactional Outbox pattern က ဒီပြဿနာကို သေသေချာချာ ဖြေရှင်းပေးပါတယ်။ HTTP request ထဲကနေ broker ဆီ တိုက်ရိုက်မပို့သေးဘဲ PostgreSQL transaction တစ်ခုတည်းထဲမှာ domain data ရော outbox event table ထဲကိုပါ အတူတကွ သိမ်းလိုက်ပါတယ်။ အဲဒီအခါ နှစ်ခုလုံး အတူ commit ဖြစ်ရင်ဖြစ်၊ မဖြစ်ရင် နှစ်ခုလုံး rollback ဖြစ်သွားပါတယ်။",
              "ပြီးမှ relay worker တစ်ခုက မပို့ရသေးတဲ့ outbox row တွေကို ဖတ်ပြီး Kafka / RabbitMQ ဆီ ပို့ပေးကာ ack ရမှ published မှတ်လိုက်ပါတယ်။ Consumer ဘက်မှာလည်း processed event ID ကို သိမ်းထားပြီး idempotent ဖြစ်အောင် ရေးထားရင် message နှစ်ခါဝင်လာလည်း စာရင်းနှစ်ခါမတွက်မိတော့ပါဘူး။",
            ],
            diagram: {
              id: "event-driven-outbox",
              caption:
                "Database transaction တစ်ခုတည်းထဲမှာ Domain Row နဲ့ Outbox Event ကို အတူသိမ်းပြီး Broker ကနေ Idempotent Consumer တွေနဲ့ Dead-Letter Queue (DLQ) ဆီ ဖြန့်ပေးပုံ။",
            },
            bullets: [
              "Consumer တိုင်းကို at-least-once delivery အတွက် idempotent ဖြစ်အောင် ရေးထားသင့်ပါတယ်။",
              "Exponential backoff retry နဲ့ Dead-Letter Queue (DLQ) တွဲထားပေးရင် payload မှားနေတဲ့ message တစ်ခုကြောင့် နောက်က event တွေ ပိတ်မနေတော့ပါဘူး။",
              "Event envelope တိုင်းမှာ correlation ID ထည့်ထားပေးရင် HTTP log ကနေ async worker log တွေအထိ လိုက်ရှာရတာ အများကြီးပိုမြန်ပါတယ်။",
            ],
          },
          {
            heading: "RabbitMQ နဲ့ Kafka ကို ကိုယ့် Workload အလိုက် ရွေးချယ်ခြင်း",
            paragraphs: [
              "RabbitMQ ရော Kafka ရော production မှာ စိတ်ချရတဲ့ tool တွေပါ။ Background task queue တွေ၊ email/notification ပို့တာတွေ၊ flexible routing နဲ့ ရိုးရှင်းတဲ့ DLQ လိုအပ်ရင် RabbitMQ က ပေါ့ပါးပြီး team အသေးတွေအတွက် ထိန်းသိမ်းရလွယ်ပါတယ်။",
              "High-throughput event stream တွေ၊ consumer group အများကြီးက တူညီတဲ့ history ကို ပြန်ဖတ်ဖို့ ဒါမှမဟုတ် reporting table အသစ်တစ်ခုကို အစကနေ event replay ပြန်လုပ်တည်ဆောက်ဖို့ လိုအပ်ရင်တော့ Kafka ရဲ့ append-only log ပုံစံက ပိုသင့်တော်ပါတယ်။",
            ],
            table: {
              headers: ["အချက်အလက်", "RabbitMQ", "Apache Kafka"],
              rows: [
                [
                  "အခြေခံပုံစံ",
                  "Routing exchange ပါတဲ့ Message Queue",
                  "Distributed append-only commit log",
                ],
                [
                  "Retention",
                  "Consumer ack ပေးပြီးတာနဲ့ ဖျက်ပေး",
                  "သတ်မှတ်အချိန်/အရွယ်အစားအထိ သိမ်းထားပြီး replay လုပ်နိုင်",
                ],
                [
                  "အသင့်တော်ဆုံးနေရာ",
                  "Background jobs, emails, task queues",
                  "Audit streams, analytics pipelines, event replay",
                ],
                [
                  "ထိန်းသိမ်းရမှု",
                  "Team အသေးတွေအတွက် run ရတာ လွယ်ကူ",
                  "Cluster & partition planning ပိုလိုအပ်",
                ],
              ],
            },
            callout: {
              label: "လက်တွေ့ အကြံပြုချက်",
              body: "Module boundary တွေ သန့်ရှင်းတဲ့ Modular Monolith တစ်ခုနဲ့ message queue တစ်ခုက business တစ်ခုကို နှစ်ချီပြီး ကောင်းကောင်းမောင်းနှင်ပေးနိုင်ပါတယ်။ Independent scaling ဒါမှမဟုတ် team autonomy တကယ်လိုအပ်လာတဲ့အခါမှ service ခွဲထုတ်တာ ပိုထိရောက်ပါတယ်။",
            },
          },
        ],
      },
    },
  },
  {
    slug: "refactoring-a-5000-line-service-without-stopping-delivery",
    date: "2026-08-03",
    category: "Architecture",
    tags: ["Refactoring", "Clean Architecture", "DDD", "Testing"],
    content: {
      en: {
        title:
          "How to Refactor a 5,000-Line Service File Without Stopping Feature Delivery",
        excerpt:
          "Every growing product eventually ends up with a giant service file nobody wants to touch. Freezing feature work for a two-month rewrite almost always fails — here is how the Strangler Fig approach lets you clean up legacy code slice by slice in production.",
        readTime: "10 min read",
        sections: [
          {
            heading: "How a clean service quietly grows into a 5,000-line monster",
            paragraphs: [
              "Nobody sets out to write a 5,000-line service file. It happens gradually while a team is doing the right thing — shipping features fast for real customers. First you put CRUD methods in one file. Then you add pricing discounts, date calculations, notification triggers, webhook handlers, and reporting helpers into the exact same class because all the dependencies are already injected there.",
              "A year later, every pull request touches that same file. Merge conflicts happen daily. Changing one pricing rule accidentally breaks an unrelated cron job 2,000 lines lower. New developers are afraid to touch it because mocking twelve injected services just to write one unit test takes half a day.",
              "At that point, teams usually suggest a big-bang rewrite: freeze features for six weeks and rebuild the module from scratch. In practice, business priorities rarely pause for six weeks, and rewrites almost always re-introduce subtle edge cases that the ugly legacy file had quietly solved years ago.",
            ],
          },
          {
            heading: "The Strangler Fig playbook: migrating one vertical slice at a time",
            paragraphs: [
              "Instead of rewriting everything at once, the Strangler Fig pattern keeps your existing HTTP contracts and database tables untouched while migrating one focused workflow at a time into a clean layered structure.",
              "Each extracted slice follows a predictable flow: a thin controller validates the DTO and calls one dedicated Use Case class. The Use Case coordinates pure domain objects (value objects, lifecycle strategies, and policies that have zero framework or ORM imports), persists changes through narrow repository interfaces, and emits a domain event for side effects like emails or push notifications.",
              "Meanwhile, the old legacy service method becomes a two-line delegator pointing to the new Use Case — or disappears altogether once callers are updated. Every week, the legacy file shrinks a little more while product delivery keeps moving at full speed.",
            ],
            diagram: {
              id: "strangler-refactor",
              caption:
                "Controllers keep stable API contracts while individual workflows move into focused Use Cases, pure domain policies, and async event listeners — shrinking the legacy service safely over time.",
            },
            bullets: [
              "Start with pure domain value objects first: encapsulating money/discount math, date cutoffs, and period validation immediately eliminates duplicated bugs across services with zero risky DB migrations.",
              "Extract side effects out of core transactions: moving emails, push notifications, and audit logs into event listeners cuts hundreds of lines of noise out of business workflows.",
              "Apply the Boy Scout rule with discipline: whenever a bug fix or new requirement touches a giant legacy method, extract that specific use case cleanly rather than bolting another if-else block onto the monolith.",
            ],
          },
          {
            heading: "Characterization tests before touching a single line",
            paragraphs: [
              "The scariest part of refactoring legacy code is breaking an undocumented edge case that production customers depend on. Before extracting any slice, write a small set of characterization tests against the existing endpoint or method — capturing what it actually returns today for normal cases, zero-price edge cases, boundary dates, and invalid inputs.",
              "Once those tests are green, you can move business logic into pure domain classes and refactor internals freely. Because pure domain classes have zero ORM or framework dependencies, their unit tests run in milliseconds without fragile 200-line mock setups.",
            ],
            callout: {
              label: "Picking your first pilot slice",
              body: "Choose a workflow that is painful enough to matter — like check-in validation or pricing calculation — yet self-contained enough to ship in 3 to 5 days. A fast, clean first win builds team confidence and creates a concrete reference pattern for every slice after it.",
            },
          },
          {
            heading: "Guarding the new architecture with lightweight CI rules",
            paragraphs: [
              "Refactoring fails when new features keep landing in the old style faster than you can clean it up. Adding a few lightweight guardrails in CI — strict TypeScript checks (tsc --noEmit), linting rules against explicit any on modified files, and a short one-page architecture note in your repository — ensures every new feature follows the clean layered pattern from day one.",
            ],
          },
        ],
      },
      my: {
        title:
          "Feature Delivery မရပ်ဘဲ 5,000-Line Legacy Service File တစ်ခုကို ဘယ်လို Refactor လုပ်မလဲ (Strangler Fig Playbook)",
        excerpt:
          "Product ကြီးလာတာနဲ့အမျှ ဘယ်သူမှ မထိချင်တော့တဲ့ service file အကြီးကြီးတွေ ပေါ်လာတတ်ပါတယ်။ Feature တွေရပ်ပြီး အစကနေ ပြန်ရေးတာထက် Strangler Fig နည်းလမ်းနဲ့ production မထိခိုက်ဘဲ တစ်ပိုင်းချင်း ဘယ်လိုသန့်စင်သွားနိုင်လဲဆိုတာ မျှဝေထားပါတယ်။",
        readTime: "၁၀ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "သန့်ရှင်းတဲ့ Service File တစ်ခု 5,000-Line ဘယ်လိုဖြစ်သွားတတ်လဲ",
            paragraphs: [
              "ဘယ် developer မှ အစကတည်းက line ၅,၀၀၀ ရှိတဲ့ service file ကြီး ရေးမယ်ဆိုပြီး မရည်ရွယ်ကြပါဘူး။ Customer တွေအတွက် feature တွေ မြန်မြန်ထုတ်ပေးရင်းနဲ့ပဲ တဖြည်းဖြည်း ကြီးလာတာပါ။ အစပိုင်းမှာ CRUD method တွေ ထည့်တယ်၊ နောက်တော့ discount တွက်တာ၊ date cutoff စစ်တာ၊ notification ပို့တာ၊ webhook ကိုင်တာနဲ့ report helper တွေအားလုံး dependency တွေ အဆင်သင့်ရှိနေတဲ့ အဲဒီ class တစ်ခုတည်းထဲ စုထည့်မိသွားတတ်ပါတယ်။",
              "တစ်နှစ်လောက်ကြာတဲ့အခါ PR တိုင်းက အဲဒီ file တစ်ခုတည်းကိုပဲ ထိနေပြီး merge conflict တွေ နေ့တိုင်းတက်လာပါတယ်။ Pricing logic တစ်ကြောင်းပြင်လိုက်ရုံနဲ့ အောက်က line ၂,၀၀၀ ကျော်မှာရှိတဲ့ cron method တစ်ခု ပျက်သွားတာမျိုး ဖြစ်တတ်သလို၊ unit test တစ်ခုရေးဖို့ service ၁၂ ခုလောက် mock လုပ်နေရတာကြောင့် ဘယ်သူမှ test မရေးချင်တော့ပါဘူး။",
              "အဲဒီအချိန်မှာ အများစုက feature တွေ ၆ ပတ်လောက်ရပ်ပြီး အစကနေ ပြန်ရေးမယ် (big-bang rewrite) လို့ စဉ်းစားတတ်ကြပါတယ်။ ဒါပေမဲ့ လက်တွေ့မှာ business က ၆ ပတ် ရပ်ပေးဖို့ ခက်သလို အစကနေ ပြန်ရေးတဲ့အခါ legacy file ထဲမှာ တိတ်တဆိတ် ရှင်းထားပြီးသား edge case တွေ ပြန်ပေါ်လာတတ်ပါတယ်။",
            ],
          },
          {
            heading: "Strangler Fig နည်းလမ်း — Vertical Slice တစ်ခုချင်း ခွဲထုတ်ခြင်း",
            paragraphs: [
              "အားလုံးကို တစ်ပြိုင်နက် ပြန်မရေးဘဲ Strangler Fig pattern ကို သုံးတဲ့အခါ လက်ရှိ HTTP API contract တွေနဲ့ database table တွေကို လုံးဝမထိခိုက်စေဘဲ workflow တစ်ခုချင်းစီကိုပဲ သန့်ရှင်းတဲ့ layered structure အသစ်ထဲ ရွှေ့ပြောင်းသွားနိုင်ပါတယ်။",
              "ခွဲထုတ်လိုက်တဲ့ slice တစ်ခုချင်းစီမှာ ပုံစံတစ်ခုတည်း ရှိပါတယ် — thin controller က DTO ကို စစ်ပြီး သီးသန့် Use Case class တစ်ခုကို ခေါ်ပါတယ်။ Use Case က framework နဲ့ ORM import လုံးဝမပါတဲ့ pure domain object တွေ (value objects, strategies, policies) ကို သုံးပြီး repository interface ကနေ database သိမ်းကာ email / push notification လို side effect တွေအတွက် domain event ထုတ်ပေးပါတယ်။",
              "Legacy service ထဲက method အဟောင်းကတော့ Use Case အသစ်ကို လှမ်းခေါ်ပေးတဲ့ thin delegator လေးအဖြစ် ပြောင်းသွားပြီး တစ်ပတ်ချင်းစီ legacy file က တဖြည်းဖြည်း သေးသွားပါတယ်။ Feature delivery လည်း လုံးဝမရပ်သွားပါဘူး။",
            ],
            diagram: {
              id: "strangler-refactor",
              caption:
                "HTTP Controller contract မပြောင်းဘဲ workflow တစ်ခုချင်းစီကို Focused Use Case၊ Pure Domain Policy နဲ့ Event Listener တွေထဲ ခွဲထုတ်ပြီး Legacy Service ကို တဖြည်းဖြည်း လျှော့ချသွားပုံ။",
            },
            bullets: [
              "Pure domain value object တွေကနေ အရင်စသင့်ပါတယ် — pricing/discount တွက်ချက်မှု၊ date cutoff နဲ့ duration validation တွေကို ခွဲထုတ်လိုက်တာက database migration မလိုဘဲ bug တွေကို ချက်ချင်းလျှော့ချပေးနိုင်ပါတယ်။",
              "Side effect တွေကို core transaction ထဲက ခွဲထုတ်သင့်ပါတယ် — email၊ push notification နဲ့ audit log တွေကို event listener ထဲ ရွှေ့လိုက်ရင် business workflow က အများကြီး ပိုရှင်းသွားပါတယ်။",
              "Bug fix ဒါမှမဟုတ် feature အသစ်တစ်ခုက legacy method ကြီးတစ်ခုကို ထိလာတိုင်း if-else ထပ်ကပ်မယ့်အစား အဲဒီ use case ကို သန့်သန့်ရှင်းရှင်း ခွဲထုတ်သွားတာက ရေရှည်မှာ အထိရောက်ဆုံးပါ။",
            ],
          },
          {
            heading: "Code မပြင်ခင် Characterization Test တွေ အရင်ရေးထားခြင်း",
            paragraphs: [
              "Legacy code ကို refactor လုပ်တဲ့အခါ အစိုးရိမ်ရဆုံးက production customer တွေ မှီခိုနေတဲ့ undocumented edge case တစ်ခုခု ပျက်သွားမှာကိုပါ။ Slice တစ်ခု မခွဲထုတ်ခင် လက်ရှိ endpoint ဒါမှမဟုတ် method ရဲ့ အပြုအမူကို ဖမ်းယူထားတဲ့ characterization test အနည်းငယ် (ပုံမှန် case၊ zero-price case၊ boundary date နဲ့ invalid input တွေ) ကို အရင်ရေးထားသင့်ပါတယ်။",
              "အဲဒီ test တွေ အောင်နေပြီဆိုရင် internal logic တွေကို pure domain class တွေထဲ စိတ်ချလက်ချ ရွှေ့ပြောင်းနိုင်ပါတယ်။ Pure domain class တွေမှာ ORM နဲ့ framework dependency မပါတဲ့အတွက် unit test တွေက mock အရှည်ကြီးတွေ မလိုဘဲ millisecond ပိုင်းအတွင်း run နိုင်ပါတယ်။",
            ],
            callout: {
              label: "ပထမဆုံး Pilot Slice ရွေးချယ်ပုံ",
              body: "အရမ်းကြီးလွန်းတဲ့ module ကြီးနဲ့ မစဘဲ ၃ ရက်ကနေ ၅ ရက်အတွင်း အပြီးသတ်နိုင်ပြီး တကယ်လည်း အကျိုးသိသာမယ့် slice တစ်ခု (ဥပမာ check-in validation ဒါမှမဟုတ် pricing calculation) ကို အရင်ရွေးသင့်ပါတယ်။ ပထမဆုံး slice အောင်မြင်သွားရင် နောက် slice တွေအတွက် ရှင်းလင်းတဲ့ reference pattern တစ်ခု ရသွားပါတယ်။",
            },
          },
          {
            heading: "CI Guardrail အသေးစားတွေနဲ့ Architecture အသစ်ကို ထိန်းသိမ်းခြင်း",
            paragraphs: [
              "Refactoring လုပ်နေတုန်း feature အသစ်တွေက ပုံစံအဟောင်းအတိုင်း ဆက်ဝင်နေရင် ဘယ်တော့မှ မပြီးနိုင်ပါဘူး။ CI ထဲမှာ strict TypeScript check (tsc --noEmit) ထည့်ထားတာ၊ ပြင်ဆင်ထားတဲ့ file တွေမှာ explicit any မပါအောင် lint စစ်တာနဲ့ repo ထဲမှာ စာမျက်နှာတစ်မျက်နှာစာ architecture guideline တိုတိုလေး ထားပေးတာတွေက feature အသစ်တိုင်းကို ပုံစံအသစ်အတိုင်း သပ်သပ်ရပ်ရပ် ထွက်လာစေပါတယ်။",
            ],
          },
        ],
      },
    },
  },
];
