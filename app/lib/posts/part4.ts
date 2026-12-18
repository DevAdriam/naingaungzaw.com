import type { BlogPost } from "./types";

export const postsPart4: BlogPost[] = [
  {
    slug: "building-fast-under-real-world-3g-networks-redis-resilience",
    date: "2026-07-19",
    category: "Backend",
    tags: ["Redis", "Rate Limiting", "Caching", "Performance"],
    content: {
      en: {
        title:
          "Building Fast Under Real-World Mobile Networks: Caching, Rate Limiting & Graceful Degradation",
        excerpt:
          "Fast APIs on fiber broadband can still feel sluggish on real Southeast Asian cellular connections. Here is how sliding-window rate limiting, jittered Redis caching, stampede locks, and graceful fallbacks keep apps responsive under real traffic.",
        readTime: "8 min read",
        sections: [
          {
            heading: "Why real mobile traffic exposes weak API boundaries",
            paragraphs: [
              "When you test an app on office Wi-Fi, round-trip latency is tiny and every screen feels snappy. Once real users open your app on congested cellular networks, however, two things happen immediately: slow responses cause impatient users (and flaky mobile clients) to retry the same search or listing request multiple times, and public endpoints quickly attract automated scrapers.",
              "Without a distributed rate limiter at the edge, one misbehaving mobile release or bot burst can saturate your PostgreSQL connection pool in seconds. Putting Redis in front of your public search, geocoding, and catalog endpoints lets multiple API instances share fast, consistent rate-limit counters.",
              "Choosing a sliding-window or token-bucket algorithm over a naive fixed window avoids the classic boundary spike where a client fires 100 requests at 12:00:59 and another 100 at 12:01:01 — effectively doubling your allowed throughput in two seconds.",
            ],
            diagram: {
              id: "redis-resilience",
              caption:
                "Incoming traffic passes through a sliding-window Redis rate limiter and a jittered cache-aside layer before touching the primary database, with graceful fallback on Redis timeouts.",
            },
          },
          {
            heading: "Cache-aside, TTL jitter, and avoiding cache stampedes",
            paragraphs: [
              "Caching hot read endpoints with the cache-aside pattern is one of the cleanest performance wins in backend engineering: check Redis first, query PostgreSQL on a miss, and write the compact response back to Redis with a short TTL.",
              "The subtle failure mode appears when hundreds of popular cache keys share the exact same TTL and expire at the same second during peak traffic. Suddenly, dozens of concurrent requests miss Redis together and slam PostgreSQL with the exact same heavy query — a classic cache stampede.",
              "Two lightweight techniques stop stampedes cold: adding ±10–15% random jitter to every TTL so expirations spread smoothly over time, and using singleflight request coalescing (or a short mutex lock) on hot keys so only one request recomputes the database query while concurrent callers wait briefly for the fresh result.",
            ],
            bullets: [
              "Trim response payloads for mobile clients: returning only the fields a list card needs cuts cellular transfer time far more than micro-optimizing server JSON serialization.",
              "Include schema version, tenant, and language inside cache keys so deployments and bilingual responses never serve mismatched shapes.",
              "Invalidate explicitly on writes for user-facing profiles, while letting high-churn search caches expire naturally with short jittered TTLs.",
            ],
          },
          {
            heading: "Graceful degradation when Redis briefly goes dark",
            paragraphs: [
              "One mistake that occasionally turns a small infrastructure hiccup into a full outage is letting a Redis timeout crash every API route. Unless Redis is holding strict security state, cache reads and non-critical rate checks should configure tight command timeouts (for example 150–300ms) and degrade gracefully to PostgreSQL when Redis is temporarily unreachable.",
              "Your primary database might work slightly harder during a brief 15-second Redis failover, which is infinitely better than showing 500 errors to every active user trying to book or check in.",
            ],
            callout: {
              label: "Watch your fallback metrics",
              body: "Always track cache hit ratio and Redis fallback counters in monitoring. A silently misconfigured cache that falls back to PostgreSQL on every request can hide for weeks until a traffic spike exposes it.",
            },
          },
        ],
      },
      my: {
        title:
          "Mobile Network အခြေအနေအမျိုးမျိုးမှာ API မြန်ဆန်တည်ငြိမ်နေအောင် Redis Caching၊ Rate Limiting နဲ့ Graceful Degradation တည်ဆောက်ခြင်း",
        excerpt:
          "Office Wi-Fi မှာ မြန်နေတဲ့ API တွေက တကယ့် mobile cellular network ပေါ်ရောက်တဲ့အခါ retry တွေ၊ burst traffic တွေနဲ့ database ဝန်ပိလာတတ်ပါတယ်။ Sliding-window rate limiting၊ TTL jitter၊ stampede ကာကွယ်ပုံနဲ့ Redis fallback ဒီဇိုင်းတွေကို မျှဝေထားပါတယ်။",
        readTime: "၈ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "Real-World Mobile Traffic မှာ API Boundary တွေ ဘာကြောင့် အရေးကြီးလာလဲ",
            paragraphs: [
              "Office Wi-Fi ပေါ်မှာ စမ်းကြည့်တုန်းက screen တိုင်း မြန်မြန်ဆန်ဆန် တက်နေပေမဲ့ တကယ့် user တွေ mobile cellular network ပေါ်ကနေ သုံးလာတဲ့အခါ အခြေအနေက ပြောင်းသွားပါတယ်။ Response ခဏနှေးတာနဲ့ user တွေ refresh ထပ်ခါထပ်ခါ ဆွဲတာ၊ mobile client က timeout ဖြစ်လို့ retry ထပ်ခေါ်တာတွေ များလာသလို public search endpoint တွေမှာ bot scraper တွေလည်း ဝင်လာတတ်ပါတယ်။",
              "Edge မှာ distributed rate limiter မရှိရင် client bug တစ်ခု ဒါမှမဟုတ် bot burst တစ်ခုကြောင့် စက္ကန့်ပိုင်းအတွင်း PostgreSQL connection pool ပြည့်သွားနိုင်ပါတယ်။ Public search၊ geocoding နဲ့ catalog endpoint တွေအရှေ့မှာ Redis rate limiter ထားပေးရင် API instance အများကြီးကြား rate-limit counter ကို တိတိကျကျ မျှသုံးနိုင်ပါတယ်။",
              "Fixed window မှာ 12:00:59 နဲ့ 12:01:01 ကြား ၂ စက္ကန့်အတွင်း burst နှစ်ဆဝင်နိုင်တဲ့ အားနည်းချက်ရှိတာကြောင့် sliding window ဒါမှမဟုတ် token bucket algorithm ကို ရွေးသုံးတာ ပိုချောမွေ့ပါတယ်။",
            ],
            diagram: {
              id: "redis-resilience",
              caption:
                "API traffic ကို Sliding-Window Rate Limiter နဲ့ TTL Jitter ပါတဲ့ Redis Cache-Aside အလွှာကနေ ဖြတ်သန်းစေပြီး Redis timeout ဖြစ်ရင် graceful fallback လုပ်ပေးပုံ။",
            },
          },
          {
            heading: "Cache-Aside၊ TTL Jitter နဲ့ Cache Stampede ကာကွယ်နည်း",
            paragraphs: [
              "အဖတ်များတဲ့ endpoint တွေအတွက် cache-aside pattern က အထိရောက်ဆုံး performance win တစ်ခုပါ — Redis မှာ အရင်ရှာပြီး miss ဖြစ်မှ PostgreSQL ကနေ ဖတ်ကာ TTL တိုတိုနဲ့ ပြန်သိမ်းပေးတာ ဖြစ်ပါတယ်။",
              "ဒါပေမဲ့ peak traffic အချိန်မှာ popular cache key ရာနဲ့ချီပြီး တူညီတဲ့ TTL ကြောင့် စက္ကန့်တစ်ခုတည်းမှာ expire ဖြစ်သွားရင် concurrent request တွေအားလုံး database ဆီ တစ်ပြိုင်နက် ဝင်တိုးသွားတဲ့ cache stampede ပြဿနာ ဖြစ်တတ်ပါတယ်။",
              "ဒါကို ကာကွယ်ဖို့ TTL တိုင်းမှာ ±၁၀%–၁၅% လောက် random jitter ထည့်ပေးထားတာနဲ့ hot key တွေအတွက် singleflight / short mutex lock သုံးထားပေးရင် request တစ်ခုတည်းကပဲ database ကို ပြန်ဖတ်ပြီး ကျန် request တွေက အဲဒီရလဒ်ကို မျှသုံးနိုင်ပါတယ်။",
            ],
            bullets: [
              "Mobile list endpoint တွေမှာ တကယ်လိုအပ်တဲ့ field တွေကိုပဲ ရွေးပြန်ပေးတာက payload အရွယ်အစားကို သိသိသာသာ လျှော့ချပေးနိုင်ပါတယ်။",
              "Cache key တွေထဲမှာ schema version၊ tenant နဲ့ language တွေ ထည့်ထားပေးရင် deploy အသစ်တင်ချိန်နဲ့ ဘာသာစကား ၂ မျိုးသုံးချိန်မှာ data မရောတော့ပါဘူး။",
              "User profile လို ချက်ချင်းပြောင်းဖို့လိုတဲ့ data တွေကို write လုပ်ချိန်မှာ explicit invalidate လုပ်ပြီး search cache တွေကိုတော့ short jittered TTL နဲ့ expire ဖြစ်စေတာ ပိုရှင်းပါတယ်။",
            ],
          },
          {
            heading: "Redis ခဏမရတဲ့အချိန် Graceful Degradation ဖြစ်အောင် ထိန်းသိမ်းခြင်း",
            paragraphs: [
              "Production မှာ သတိထားသင့်တဲ့အချက်က Redis ခဏ timeout ဖြစ်ရုံနဲ့ API တစ်ခုလုံး 500 error ပြန်ပေးမိတာမျိုး မဖြစ်အောင် ထိန်းထားတာပါ။ Cache read တွေအတွက် command timeout ကို 150–300ms လောက် တိုတိုသတ်မှတ်ထားပြီး Redis ခဏမရချိန်မှာ PostgreSQL ဆီ ချောချောမွေ့မွေ့ fallback လုပ်ပေးနိုင်ရင် user တွေအတွက် service မပြတ်တောက်တော့ပါဘူး။",
            ],
            callout: {
              label: "Monitoring အကြံပြုချက်",
              body: "Cache hit ratio နဲ့ Redis fallback အကြိမ်ရေကို dashboard မှာ အမြဲစောင့်ကြည့်ထားသင့်ပါတယ်။ Cache config မှားပြီး request တိုင်း database ဆီ fallback ဖြစ်နေတာကို မသိဘဲ ကြာသွားရင် traffic များလာတဲ့နေ့ကျမှ database ဝန်ပိလာတတ်ပါတယ်။",
            },
          },
        ],
      },
    },
  },
  {
    slug: "why-premature-design-systems-fail-extracting-ui-after-three-screens",
    date: "2026-06-11",
    category: "Frontend",
    tags: ["React", "TypeScript", "Design Systems", "Monorepo"],
    content: {
      en: {
        title:
          "Why Premature Design Systems Fail — And How Extracting UI After Three Screens Multiplies Team Speed",
        excerpt:
          "Building an internal UI library before real product screens exist almost always creates rigid abstractions. Here is how waiting for three real use cases, using slot composition, and keeping domain logic out of shared packages accelerates multi-app teams.",
        readTime: "8 min read",
        sections: [
          {
            heading: "Why day-one design systems often slow product teams down",
            paragraphs: [
              "Early in a project, it is tempting to pause feature work for two or three weeks and build a pristine internal component library from scratch. In practice, premature UI abstraction rarely ages well. Without real screens in front of you, it is easy to guess props nobody uses while missing the messy layout, keyboard, and validation edge cases real workflows actually require.",
              "Extraction is much more grounded than invention. While building across Project Management, Calendar, CRM, and HR modules on an internal operations platform, waiting until three real modules were already live made the genuine repetition unmistakable: filterable data tables, slide-over drawers, date-range pickers, and form layouts were being rebuilt across every folder.",
              "Once those recurring patterns were extracted into a lean, typed component layer, building subsequent modules shifted from wiring boilerplate state and layout CSS to assembling proven building blocks — letting the team ship new modules dramatically faster.",
            ],
          },
          {
            heading: "The Rule of Three and strict downward dependencies",
            paragraphs: [
              "A practical guideline is promoting a UI pattern into the shared layer only after it appears in at least three real screens. By the third screen, you have seen enough real variation to design a minimal, honest API instead of a bloated wrapper.",
              "Equally important is keeping the dependency graph strictly one-way: product applications import primitives from the shared UI package, while the shared package knows nothing about API endpoints, auth tokens, or domain models.",
            ],
            diagram: {
              id: "component-extraction",
              caption:
                "Product apps depend downward on a thin, domain-agnostic UI primitives layer. Business logic and API state remain cleanly inside each application.",
            },
            bullets: [
              "Prefer slot-based composition (children and compound sub-components) over prop explosion — a table with composable toolbar, row, and empty-state slots beats a component with 30 boolean flags.",
              "Keep design tokens (spacing, typography, radius, semantic colors) centralized so visual refinements propagate consistently across every screen.",
              "Invest in clean TypeScript generics and sensible defaults: when assembling a new CRUD view takes 20 minutes with full autocomplete, teammates adopt the library willingly.",
            ],
          },
          {
            heading: "Scaling shared UI across a multi-app monorepo",
            paragraphs: [
              "That same discipline multiplies in value inside a Turborepo monorepo where one backend serves multiple web applications — such as a guest-facing portal, a merchant operations dashboard, and a platform admin console.",
              "Publishing extracted primitives as an internal workspace package guarantees consistent typography, focus rings, and interaction patterns across every dashboard, while each app stays free to own its own routing, server loaders, and business state.",
            ],
            callout: {
              label: "A quick boundary test",
              body: "Whenever a backend API field change forces you to modify your shared UI library, domain logic has quietly leaked into your primitives. Moving data formatting and API mapping back up into the app layer restores clean reusability.",
            },
          },
        ],
      },
      my: {
        title:
          "အစောကြီးဆောက်တဲ့ Design System တွေ ဘာကြောင့် မအောင်မြင်တတ်လဲ — Screen ၃ ခုပြီးမှ UI ခွဲထုတ်ခြင်း",
        excerpt:
          "Product screen တွေ မရှိသေးခင် internal UI library အကြီးကြီးကြိုဆောက်တာထက် တကယ်ထပ်နေတဲ့ pattern တွေကို Rule of Three နဲ့ ဘယ်လိုခွဲထုတ်မလဲ၊ Monorepo ထဲက App တွေကြား UI consistency ကို domain logic မရောဘဲ ဘယ်လိုထိန်းမလဲဆိုတာ မျှဝေထားပါတယ်။",
        readTime: "၈ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "Day-1 မှာ ကြိုဆောက်တဲ့ Design System တွေ ဘာကြောင့် အချိန်ပိုကုန်စေတတ်လဲ",
            paragraphs: [
              "Project အစပိုင်းမှာ feature အလုပ်တွေကို ၂ ပတ် ၃ ပတ်လောက် ခဏရပ်ပြီး ပြီးပြည့်စုံတဲ့ internal component library တစ်ခုကို အစကနေ ဆောက်ချင်တတ်ကြပါတယ်။ လက်တွေ့မှာတော့ တကယ့် screen တွေ မရှိသေးခင် မှန်းဆောက်ထားတဲ့ prop တွေက အသုံးမလိုဘဲ၊ တကယ်လိုအပ်တဲ့ layout၊ keyboard accessibility နဲ့ validation edge case တွေကျတော့ မပါလာတာမျိုး ကြုံရတတ်ပါတယ်။",
              "အဲဒီအစား ရှိပြီးသား product code ထဲကနေ တကယ်ထပ်နေတာတွေကို ခွဲထုတ် (extract) တာက အများကြီးပိုတိကျပါတယ်။ Project Management၊ Calendar၊ CRM နဲ့ HR module တွေပါတဲ့ internal operations platform မှာ လုပ်ခဲ့တုန်းက module ၃ ခုလောက် ထွက်ပြီးမှ ပြန်သုံးသပ်ကြည့်တဲ့အခါ filterable data table တွေ၊ slide-over drawer တွေ၊ date-range picker တွေနဲ့ form layout တွေက folder တိုင်းမှာ ထပ်တလဲလဲ ပြန်ရေးနေရတာကို ရှင်းရှင်းလင်းလင်း မြင်တွေ့ခဲ့ရပါတယ်။",
              "အဲဒီ ထပ်နေတဲ့ pattern တွေကို typed component layer တစ်ခုအဖြစ် စနစ်တကျ ခွဲထုတ်လိုက်တဲ့အခါ နောက်ထပ် module အသစ်တွေ ဆောက်ရတာ boilerplate တွေ အစကပြန်ရေးနေစရာ မလိုတော့ဘဲ team တစ်ခုလုံးရဲ့ delivery speed သိသိသာသာ မြန်ဆန်သွားပါတယ်။",
            ],
          },
          {
            heading: "Rule of Three နဲ့ တစ်ဖက်တည်းသွားတဲ့ Dependency",
            paragraphs: [
              "လက်တွေ့အသုံးဝင်တဲ့ စည်းမျဉ်းတစ်ခုက UI pattern တစ်ခုဟာ တကယ့် screen ၃ ခုထက်မနည်းမှာ ထပ်လာပြီဆိုမှ shared layer ထဲ ဆွဲထုတ်တာပါ။ တတိယ screen လောက်ရောက်တဲ့အခါ ဘယ်အပိုင်းက တူပြီး ဘယ်အပိုင်းက ပြောင်းလဲတတ်လဲဆိုတာ မြင်ပြီးသားဖြစ်လို့ API ဒီဇိုင်းက ပိုသန့်ရှင်းသွားပါတယ်။",
              "နောက်တစ်ခု အရေးကြီးတာက dependency လမ်းကြောင်းကို အပေါ်ကနေ အောက်ကိုပဲ ထားတာပါ။ Product app တွေကပဲ shared UI package ကို import လုပ်သင့်ပြီး shared package ထဲမှာ API endpoint တွေ၊ auth token တွေနဲ့ business entity တွေ မပါဝင်အောင် ခွဲထားတာ ပိုကောင်းပါတယ်။",
            ],
            diagram: {
              id: "component-extraction",
              caption:
                "Product App ၃ ခုလုံးက domain logic မပါတဲ့ Shared UI Primitives layer တစ်ခုတည်းကို အောက်ဘက်ဆင်းပြီး ခေါ်သုံးပုံ။ Business logic နဲ့ API state တွေက App တစ်ခုချင်းစီထဲမှာပဲ ရှိနေပါတယ်။",
            },
            bullets: [
              "Boolean prop တွေ အများကြီးထည့်မယ့်အစား slot-based composition (children နဲ့ compound sub-component) ကို သုံးတာ ရေရှည်ထိန်းသိမ်းရ ပိုလွယ်ကူပါတယ်။",
              "Spacing၊ typography၊ border radius နဲ့ semantic color token တွေကို တစ်နေရာတည်းမှာ စုထားသင့်ပါတယ် — UI ပြင်ဆင်တဲ့အခါ screen အားလုံး တစ်ပြိုင်နက် လိုက်ပြောင်းသွားပါတယ်။",
              "TypeScript generic နဲ့ default ကောင်းကောင်းပေးထားရင် teammate တွေက CRUD screen အသစ်တစ်ခုကို မိနစ် ၂၀ လောက်နဲ့ အမြန်ဆင်နိုင်သွားပြီး အလိုအလျောက် ဝိုင်းသုံးလာကြပါတယ်။",
            ],
          },
          {
            heading: "Multi-App Monorepo မှာ ပိုပြီးသိသာလာတဲ့ အကျိုးကျေးဇူး",
            paragraphs: [
              "Backend တစ်ခုတည်းကို Guest Portal၊ Merchant Operations Dashboard နဲ့ Platform Admin Console ဆိုပြီး Web App ၃ ခုခွဲထားတဲ့ Turborepo monorepo တွေမှာ ဒီ boundary က ပိုပြီးတောင် အကျိုးရှိပါတယ်။",
              "Shared UI primitives တွေကို internal workspace package အနေနဲ့ ထားလိုက်တဲ့အခါ App ၃ ခုလုံးရဲ့ typography၊ focus state နဲ့ interaction ပုံစံတွေ တစ်သားတည်းဖြစ်နေပြီး App တစ်ခုချင်းစီကလည်း ကိုယ်ပိုင် routing၊ loader နဲ့ business state ကို လွတ်လွတ်လပ်လပ် တိုးချဲ့သွားနိုင်ပါတယ်။",
            ],
            callout: {
              label: "Boundary စစ်ဆေးနည်း",
              body: "Backend API field တစ်ခု ပြောင်းလိုက်ရုံနဲ့ Shared UI library ကိုပါ လိုက်ပြင်နေရပြီဆိုရင် domain logic တွေ UI primitive ထဲ ရောဝင်နေပြီဆိုတဲ့ လက္ခဏာပါ။ Data formatting နဲ့ API mapping အပိုင်းကို App layer ဘက် ပြန်ခွဲထုတ်ပေးတာ ပိုကောင်းပါတယ်။",
            },
          },
        ],
      },
    },
  },
];
