import type { BlogPost } from "./types";

export const postsPart5: BlogPost[] = [
  {
    slug: "zero-drift-api-contracts-standard-schema-openapi-sdks",
    date: "2026-12-14",
    category: "Architecture",
    tags: ["OpenAPI", "TypeScript", "Monorepo", "Docker"],
    content: {
      en: {
        title:
          "Zero-Drift API Contracts Across Web, Mobile & Isolated Docker Builds",
        excerpt:
          "Hand-maintaining TypeScript API wrappers across a web app and a mobile app inevitably leads to silent field drift. Here is why a shared workspace SDK package broke our isolated Docker and mobile cloud builds — and how Standard Schema + committed OpenAPI SDKs solved it with zero build penalty.",
        readTime: "9 min read",
        sections: [
          {
            heading: "How manual API clients silently drift out of sync",
            paragraphs: [
              "When one backend API serves both a web dashboard and a mobile app, most teams start with hand-written TypeScript fetch wrappers in each client. Early on, copying a few interfaces across folders feels harmless. A year later, you have a 3,000-line API client file full of manually typed response shapes.",
              "Then a backend developer renames a response field or wraps a list endpoint in a slightly different pagination envelope. Both TypeScript compilers still report zero errors because the frontend types were written by hand. The bug only surfaces at runtime when a mobile screen renders blank or a form silently drops a field.",
              "Eliminating that entire class of bugs means defining every request and response schema once on the API and generating typed client SDKs automatically — then letting CI fail any pull request where the committed SDK drifts from the live OpenAPI specification.",
            ],
          },
          {
            heading: "Why two popular approaches broke in real builds",
            paragraphs: [
              "Before landing on our current contract pipeline, we evaluated two widely recommended setups and ran into concrete production constraints with both.",
              "First, compiler-based Swagger metadata plugins that run a full TypeScript type-check pass to infer DTO types added over a minute to build times, still emitted generic Object schemas for complex response wrappers, and occasionally leaked source-relative import paths that broke compiled builds. Switching to native Standard Schema (Zod) definitions on route decorators added virtually zero milliseconds to SWC compilation and emitted exact OpenAPI 3.0 schemas — including our consistent response envelope.",
              "Second, placing the generated SDK inside a shared monorepo workspace package (like packages/api-sdk) sounds clean in theory, until you deploy with isolated app-subdirectory Dockerfiles or mobile cloud build services (like Expo EAS) that build a single app directory without the full monorepo root.",
            ],
            diagram: {
              id: "openapi-sdk-sync",
              caption:
                "Standard Schema defines request and response envelopes once in the API, exports OpenAPI 3.0 in-process, and syncs committed typed SDKs into both Web and Mobile so isolated Docker and cloud mobile builds work out of the box.",
            },
            bullets: [
              "Define request bodies, query params, and response envelopes once using Standard Schema so runtime validation and OpenAPI documentation can never diverge.",
              "Commit generated SDK folders directly inside the web and mobile app directories so isolated Dockerfiles and mobile cloud builds need zero monorepo-root hacks.",
              "Mark generated SDK paths as linguist-generated=true in .gitattributes so pull request diffs stay clean and reviewers focus on real application logic.",
              "Enforce zero drift with a fast CI contract check that regenerates the spec in memory and fails if committed client SDKs are stale.",
            ],
          },
          {
            heading: "Adopting generated SDKs incrementally without freezing features",
            paragraphs: [
              "If you already have a large legacy API client, rewriting 150 endpoints in one sprint is rarely realistic. Treating SDK adoption as an incremental migration works far better: existing legacy routes continue running untouched while every new endpoint and every modified slice adopts Standard Schema and the generated client immediately.",
              "Another practical detail in multi-app monorepos is TypeScript version skew: backend decorator and OpenAPI peer dependencies sometimes lag behind the latest TypeScript release that your web and mobile apps can already enjoy. Keeping the generated SDK output strictly clean TypeScript lets the API stay on its required peer version while web and mobile compile cleanly on newer toolchains.",
            ],
            table: {
              headers: ["Contract Strategy", "Build Overhead", "Isolated Docker / EAS", "Drift Protection"],
              rows: [
                [
                  "Manual Client Wrappers",
                  "None",
                  "Works",
                  "None — silent runtime bugs",
                ],
                [
                  "Compiler Metadata Plugin",
                  "High (~60s+ typecheck pass)",
                  "Needs shared package",
                  "Partial (often emits generic Object)",
                ],
                [
                  "Shared Workspace SDK Pkg",
                  "Low",
                  "Breaks app-only build contexts",
                  "Strong inside monorepo",
                ],
                [
                  "Standard Schema + Committed SDKs",
                  "~0ms SWC overhead",
                  "Works cleanly out of the box",
                  "Compile-time + CI zero-drift gate",
                ],
              ],
            },
            callout: {
              label: "Envelope consistency tip",
              body: "If your API uses a global response interceptor (wrapping payloads in a standard success + metadata + data envelope), wrap your OpenAPI response schemas with a matching envelope helper so generated frontend types match the exact wire payload.",
            },
          },
        ],
      },
      my: {
        title:
          "Web၊ Mobile နဲ့ Isolated Docker Build တွေကြား API Contract မလွဲအောင် Standard Schema + OpenAPI SDK ချိတ်ဆက်ခြင်း",
        excerpt:
          "Web app နဲ့ Mobile app မှာ TypeScript API wrapper တွေကို လက်နဲ့လိုက်ရေးထိန်းနေရင် field နာမည်ပြောင်းတာနဲ့ runtime bug တွေ တိတ်တဆိတ် ဝင်လာတတ်ပါတယ်။ Shared workspace package က isolated Docker / mobile cloud build တွေမှာ ဘာကြောင့် အခက်အခဲဖြစ်စေလဲနဲ့ Standard Schema + committed SDK နဲ့ ဘယ်လိုရှင်းနိုင်လဲဆိုတာ မျှဝေထားပါတယ်။",
        readTime: "၉ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "လက်နဲ့ရေးထားတဲ့ API Client တွေ ဘာကြောင့် တိတ်တဆိတ် လွဲသွားတတ်လဲ",
            paragraphs: [
              "Backend API တစ်ခုတည်းကို Web dashboard ရော Mobile app ပါ တွဲသုံးတဲ့အခါ အစပိုင်းမှာ client တစ်ခုချင်းစီထဲ fetch wrapper နဲ့ TypeScript interface တွေကို လက်နဲ့ရေးလေ့ရှိကြပါတယ်။ Feature နည်းသေးချိန်မှာတော့ အဆင်ပြေသလို ထင်ရပေမဲ့ တစ်နှစ်လောက်ကြာတဲ့အခါ လက်နဲ့ထိန်းထားရတဲ့ line ၃,၀၀၀ ကျော် API client file ကြီး ဖြစ်လာတတ်ပါတယ်။",
              "အဲဒီအချိန် backend ဘက်က response field နာမည်တစ်ခု ပြောင်းလိုက်တာ ဒါမှမဟုတ် pagination envelope ပုံစံနည်းနည်း ပြင်လိုက်တာနဲ့ frontend TypeScript compiler က error မပြပါဘူး — ဘာကြောင့်လဲဆိုတော့ frontend type တွေကို လက်နဲ့ရေးထားလို့ပါ။ တကယ့် production ရောက်မှ mobile screen တစ်ခု ဗလာဖြစ်သွားတာ ဒါမှမဟုတ် form field တစ်ခု ပျောက်သွားတာမျိုး ကြုံရတတ်ပါတယ်။",
              "ဒီပြဿနာကို အမြစ်ကနေ ရှင်းနိုင်ဖို့က API ဘက်မှာ request နဲ့ response schema ကို တစ်ကြိမ်တည်း သတ်မှတ်ပြီး client SDK တွေကို အလိုအလျောက် generate လုပ်ပေးတာ၊ ပြီးရင် CI ထဲမှာ SDK နဲ့ live OpenAPI spec မကိုက်ရင် build fail ဖြစ်အောင် စစ်ထားပေးတာ ဖြစ်ပါတယ်။",
            ],
          },
          {
            heading: "လူသုံးများတဲ့ နည်းလမ်း ၂ ခု Production Build မှာ ဘာကြောင့် အခက်အခဲရှိခဲ့လဲ",
            paragraphs: [
              "လက်ရှိ contract pipeline ကို မရွေးခင် လူသုံးများတဲ့ နည်းလမ်း ၂ ခုကို စမ်းကြည့်တဲ့အခါ လက်တွေ့ build ပိုင်းမှာ ကန့်သတ်ချက်တွေ တွေ့ခဲ့ရပါတယ်။",
              "ပထမတစ်ခုက compiler-based Swagger metadata plugin တွေပါ — build လုပ်တိုင်း TypeScript type-check အပြည့် run ရလို့ build အချိန် တစ်မိနစ်ကျော် ပိုကြာသွားသလို response wrapper အရှုပ်တွေမှာ generic Object type ပဲ ထွက်လာတတ်ပါတယ်။ အဲဒီအစား route decorator တွေမှာ Standard Schema (Zod) ကို တိုက်ရိုက်သုံးလိုက်တဲ့အခါ SWC build အချိန် လုံးဝမတိုးဘဲ တိကျတဲ့ OpenAPI 3.0 schema တွေ ထွက်လာပါတယ်။",
              "ဒုတိယတစ်ခုက generated SDK ကို monorepo ထဲက shared workspace package (ဥပမာ packages/api-sdk) ထဲ ထားတာပါ။ Local မှာ အဆင်ပြေပေမဲ့ app subdirectory တစ်ခုတည်းကိုပဲ သီးသန့် build လုပ်တဲ့ isolated Dockerfile တွေနဲ့ Expo EAS လို mobile cloud build တွေမှာ monorepo root မပါလာတဲ့အတွက် build ရှုပ်ထွေးသွားတတ်ပါတယ်။",
            ],
            diagram: {
              id: "openapi-sdk-sync",
              caption:
                "API မှာ Standard Schema တစ်ကြိမ်တည်း သတ်မှတ်ပြီး OpenAPI 3.0 ကနေ Web နဲ့ Mobile app directory တွေထဲ SDK တိုက်ရိုက် sync/commit လုပ်ထားပုံ။ Isolated Docker နဲ့ Mobile Cloud Build တွေမှာ အဆင်ပြေပြေ build လုပ်နိုင်ပါတယ်။",
            },
            bullets: [
              "Request body၊ query param နဲ့ response envelope တွေကို Standard Schema နဲ့ တစ်နေရာတည်း သတ်မှတ်ထားရင် runtime validation နဲ့ OpenAPI doc ဘယ်တော့မှ မလွဲတော့ပါဘူး။",
              "Generated SDK folder တွေကို Web နဲ့ Mobile app directory တွေထဲ တိုက်ရိုက် commit ထားပေးရင် isolated Dockerfile နဲ့ cloud mobile build တွေမှာ monorepo hack တွေ မလိုတော့ပါဘူး။",
              ".gitattributes ထဲမှာ generated folder တွေကို linguist-generated=true ထည့်ပေးထားရင် PR diff တွေ သန့်ရှင်းနေပြီး reviewer တွေက တကယ့် logic ကိုပဲ အာရုံစိုက်နိုင်ပါတယ်။",
              "CI contract check တစ်ခု ထည့်ထားပေးရင် API ပြင်ပြီး SDK sync လုပ်ဖို့ မေ့သွားတဲ့ PR တွေကို merge မလုပ်ခင် အလိုအလျောက် တားပေးနိုင်ပါတယ်။",
            ],
          },
          {
            heading: "Feature Delivery မရပ်ဘဲ တဖြည်းဖြည်း ပြောင်းလဲအသုံးပြုခြင်း",
            paragraphs: [
              "Endpoint ၁၅၀ လောက် ရှိပြီးသား codebase တစ်ခုမှာ အားလုံးကို တစ်ခါတည်း ပြန်ပြောင်းဖို့ မလွယ်ပါဘူး။ ရှိပြီးသား legacy route တွေကို ဆက်အလုပ်လုပ်ခွင့်ပေးထားပြီး endpoint အသစ်တိုင်းနဲ့ ပြင်ဆင်တဲ့ slice တိုင်းမှာ Standard Schema + generated SDK ကို တဖြည်းဖြည်း ပြောင်းသုံးသွားတာ ပိုလက်တွေ့ကျပါတယ်။",
              "Multi-app monorepo တွေမှာ API ရဲ့ decorator/OpenAPI peer dependency တွေကြောင့် TypeScript version က web/mobile နဲ့ နည်းနည်းကွာနေနိုင်ပါတယ်။ Generated SDK output က standard TypeScript ဖြစ်နေတဲ့အတွက် backend က သူ့ peer version ပေါ်မှာ ငြိမ်ငြိမ်နေရင်း web နဲ့ mobile က toolchain အသစ်တွေကို ဆက်သုံးနိုင်ပါတယ်။",
            ],
            table: {
              headers: ["Contract နည်းလမ်း", "Build Overhead", "Isolated Docker / EAS", "Drift ကာကွယ်မှု"],
              rows: [
                [
                  "Manual Client Wrapper",
                  "မရှိ",
                  "အဆင်ပြေ",
                  "မရှိ — runtime ကျမှ bug ပေါ်",
                ],
                [
                  "Compiler Metadata Plugin",
                  "များ (~60s+ ပိုကြာ)",
                  "Shared package လို",
                  "တစ်ဝက်တစ်ပျက် (Object ထွက်တတ်)",
                ],
                [
                  "Shared Workspace SDK",
                  "နည်း",
                  "App-only build မှာ ခက်ခဲ",
                  "Monorepo အတွင်း ကောင်း",
                ],
                [
                  "Standard Schema + Committed SDK",
                  "~0ms SWC overhead",
                  "အဆင်ပြေပြေ build နိုင်",
                  "Compile-time + CI zero-drift gate",
                ],
              ],
            },
            callout: {
              label: "Response Envelope မှတ်ချက်",
              body: "API မှာ global response interceptor (ဥပမာ success + metadata + data envelope) သုံးထားရင် OpenAPI response schema ကိုလည်း အဲဒီ envelope helper နဲ့ အုပ်ပေးထားမှ generate ထွက်လာတဲ့ client type တွေက တကယ့် wire payload နဲ့ အတိအကျ ကိုက်ညီမှာ ဖြစ်ပါတယ်။",
            },
          },
        ],
      },
    },
  },
  {
    slug: "multi-tenant-to-multi-branch-saas-evolution",
    date: "2026-12-06",
    category: "System Design",
    tags: ["Multi-Tenant", "Multi-Branch", "Offline-First", "SaaS"],
    content: {
      en: {
        title:
          "From Multi-Tenant to Multi-Branch SaaS: Access Snapshots, Offline Replay & Zero-Break Rollouts",
        excerpt:
          "Your SaaS tenants eventually grow and open a second or third physical location. Evolving a multi-tenant backend into a multi-branch platform without breaking existing single-branch clients takes careful contract snapshotting, permission modeling, and safe offline replay.",
        readTime: "10 min read",
        sections: [
          {
            heading: "Why multi-branch is not just adding another foreign key",
            paragraphs: [
              "Once a multi-tenant SaaS serves real brick-and-mortar businesses — like gyms, clinics, or retail chains — the happiest problem you can face is a client opening their second branch. At first glance, adding a branch identifier next to your tenant identifier looks simple. Then the real business questions arrive.",
              "If a customer bought an all-access membership last month and the business opens Branch C next week, should that customer automatically get into Branch C? What if they bought a single-branch package before multi-branch even existed? Should front-desk staff assigned to Branch A be able to search a member's basic identity when that member visits from Branch B, while still keeping Branch B's daily revenue reports hidden?",
              "Answering those questions cleanly in the data model before writing migrations saves months of painful edge-case patching.",
            ],
            diagram: {
              id: "multibranch-evolution",
              caption:
                "Organization-level identity, timezone, and pricing stay unified above branch-scoped operations, while purchased contracts snapshot their access policy and offline queues revalidate permissions on replay.",
            },
          },
          {
            heading: "Snapshotting access policies at purchase time",
            paragraphs: [
              "One of the cleanest domain decisions in multi-branch platforms is snapshotting a customer's branch-access policy directly on the purchased contract rather than looking up mutable catalog rules later.",
              "A contract captures one of three policies: ALL_BRANCHES (which naturally includes new branches opened in the future), SELECTED_BRANCHES (which locks in the exact list of branches valid at purchase time), or a single-branch scope. For legacy purchases created before multi-branch existed, a one-time backfill maps historical records to the tenant's MAIN branch so existing customers never silently lose or unexpectedly gain access.",
              "Keeping historical operational rows anchored to their originating branch — even when a customer visits another location — ensures branch-level financial and attendance reports remain accurate forever.",
            ],
            bullets: [
              "Keep tenant-wide concerns (member identity, operating timezone, billing ownership) at the organization tier, and operational concerns (POS, inventory, daily cash, check-ins) scoped to the working branch.",
              "Separate staff role permissions from branch assignments: assigning a staff member to Branch B should scope where they can act, never accidentally grant an action permission their role lacks.",
              "Backfill legacy NULL branch references deterministically to each tenant's MAIN branch during rollout so new queries never have to guess.",
            ],
          },
          {
            heading: "Backwards-compatible rollouts and safe branch archiving",
            paragraphs: [
              "You rarely get to upgrade every web client and mobile app at the exact same minute. A graceful compatibility rule lets existing single-branch clients omit a branch header only while that tenant has exactly one active branch. The moment a tenant activates a second branch, branchless operational mutations return a clear, actionable BRANCH_REQUIRED error rather than silently writing to the wrong location.",
              "Archiving a closed branch deserves similar care. Allowing an admin to archive a branch that still holds non-zero inventory, open visits, pending bookings, or active staff shifts leaves orphaned operational state behind. Enforcing pre-archive invariants — requiring stock transfers and open items to be resolved through audited workflows first — keeps accounting clean.",
            ],
          },
          {
            heading: "Making offline reception queues safe in a multi-branch world",
            paragraphs: [
              "Front-desk reception apps often support offline queuing so check-ins or walk-in sales keep moving when internet drops. Once branches exist, every queued offline action should retain four pieces of context: tenant ID, branch ID, actor ID, and an idempotency key.",
              "When connectivity returns and the queue replays, the server should revalidate the signed-in actor's current permissions and verify that the target branch is still active. If the staff member's access was revoked or the branch was archived while offline, the server rejects that queued item cleanly for review — never silently rerouting the write to a different branch.",
            ],
            callout: {
              label: "Rollout discipline",
              body: "Gate multi-branch creation behind a platform-level feature entitlement and rehearse the backfill migration on a staging copy of production data before enabling your first pilot organization.",
            },
          },
        ],
      },
      my: {
        title:
          "Multi-Tenant ကနေ Multi-Branch SaaS အဆင့်မြှင့်တင်ခြင်း — Access Snapshot၊ Offline Replay နဲ့ Zero-Break Rollout",
        excerpt:
          "SaaS client တွေ လုပ်ငန်းတိုးချဲ့ပြီး ဆိုင်ခွဲ ၂ ခု ၃ ခု ဖွင့်လာတဲ့အခါ လက်ရှိ single-branch client တွေ မပျက်စီးဘဲ multi-branch architecture ကို ဘယ်လိုစနစ်တကျ ချဲ့ထွင်သင့်လဲဆိုတာ မျှဝေထားပါတယ်။",
        readTime: "၁၀ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "Multi-Branch ဆိုတာ Branch ID Column တစ်ခုထည့်ရုံနဲ့ ဘာကြောင့် မပြီးတာလဲ",
            paragraphs: [
              "Gym၊ ဆေးခန်း ဒါမှမဟုတ် retail chain တွေလို လက်တွေ့လုပ်ငန်းတွေ သုံးနေတဲ့ multi-tenant SaaS တစ်ခုမှာ client တစ်ယောက်က ဆိုင်ခွဲအသစ်ဖွင့်လာတာက ဝမ်းသာစရာ အောင်မြင်မှုပါ။ အပေါ်ယံကြည့်ရင် tenant ID ဘေးမှာ branch ID တစ်ခုထပ်ထည့်လိုက်ရုံပဲလို့ ထင်ရပေမဲ့ လက်တွေ့ business rule တွေ စဉ်းစားလာတဲ့အခါ မေးခွန်းအများကြီး ပေါ်လာပါတယ်။",
              "ဥပမာ ပြီးခဲ့တဲ့လက all-branch package ဝယ်ထားတဲ့ customer က နောက်အပတ်မှ အသစ်ဖွင့်မယ့် Branch C ကို အလိုအလျောက် ဝင်ခွင့်ရသင့်လား၊ multi-branch မတိုင်ခင်က ဝယ်ထားတဲ့ legacy package တွေကို ဘယ် branch ပေးမလဲ၊ Branch A မှာ တာဝန်ကျတဲ့ reception ဝန်ထမ်းက Branch B က member ကို check-in ရှာခွင့်ရှိပေမဲ့ Branch B ရဲ့ နေ့စဉ်ငွေစာရင်းကို မမြင်ရအောင် ဘယ်လိုခွဲမလဲဆိုတဲ့ အချက်တွေ ဖြစ်ပါတယ်။",
              "Migration မစခင် အဲဒီ domain rule တွေကို ရှင်းရှင်းလင်းလင်း သတ်မှတ်ထားနိုင်ရင် နောက်ပိုင်း edge-case bug တွေကို လိုက်ဖာနေရတဲ့ အချိန်အများကြီး သက်သာသွားပါတယ်။",
            ],
            diagram: {
              id: "multibranch-evolution",
              caption:
                "Organization အဆင့်မှာ member identity၊ timezone နဲ့ billing ကို စုထားပြီး Branch အဆင့်မှာ POS၊ stock နဲ့ နေ့စဉ် operations တွေကို ခွဲခြားထားပုံ။ Access snapshot နဲ့ offline replay validation ပါဝင်ပါတယ်။",
            },
          },
          {
            heading: "ဝယ်ယူတဲ့အချိန်မှာပဲ Access Policy ကို Snapshot သိမ်းထားခြင်း",
            paragraphs: [
              "Multi-branch စနစ်မှာ အသန့်ရှင်းဆုံး domain ဆုံးဖြတ်ချက်တစ်ခုက customer ဝယ်လိုက်တဲ့ contract ပေါ်မှာ branch-access policy ကို တစ်ခါတည်း snapshot သိမ်းထားတာပါ။ နောက်မှ ပြောင်းလဲနိုင်တဲ့ catalog setting ကို ပြန်ကြည့်နေမယ့်အစား contract ပေါ်မှာ အတိအကျ မှတ်ထားတာ ပိုတိကျပါတယ်။",
              "Contract တစ်ခုက ALL_BRANCHES (နောင်ဖွင့်မယ့် ဆိုင်ခွဲအသစ်တွေပါ အကျုံးဝင်)၊ SELECTED_BRANCHES (ဝယ်စဉ်က ရွေးထားတဲ့ ဆိုင်ခွဲစာရင်းသာ အကျုံးဝင်) ဒါမှမဟုတ် single-branch ဆိုပြီး သိမ်းထားနိုင်ပါတယ်။ Multi-branch မတိုင်ခင်က ဝယ်ထားတဲ့ legacy record တွေကိုတော့ migration လုပ်ချိန်မှာ သက်ဆိုင်ရာ tenant ရဲ့ MAIN branch နဲ့ ချိတ်ပေးထားရင် ရှိပြီးသား customer တွေရဲ့ ဝင်ခွင့်မပျက်သွားတော့ပါဘူး။",
              "Historical transaction နဲ့ attendance row တိုင်းမှာ မူလဖြစ်ပွားခဲ့တဲ့ originating branch ID ကို အမြဲသိမ်းထားပေးရင် ဆိုင်ခွဲအလိုက် ငွေစာရင်းနဲ့ attendance report တွေ အမြဲတိကျနေပါတယ်။",
            ],
            bullets: [
              "Member identity၊ operating timezone နဲ့ billing ownership ကို organization အဆင့်မှာ ထားပြီး POS၊ stock၊ နေ့စဉ် cash နဲ့ check-in တွေကို working branch အဆင့်မှာ scope လုပ်သင့်ပါတယ်။",
              "Staff role permission နဲ့ branch assignment ကို သီးခြားခွဲထားသင့်ပါတယ် — Branch B မှာ တာဝန်ပေးလိုက်ရုံနဲ့ သူ့ role မှာ မပါတဲ့ action permission အသစ် ရသွားတာမျိုး မဖြစ်စေရပါဘူး။",
              "Rollout လုပ်ချိန်မှာ legacy NULL branch record တွေကို tenant တစ်ခုချင်းစီရဲ့ MAIN branch ဆီ စနစ်တကျ backfill လုပ်ပေးထားတာ ပိုရှင်းလင်းပါတယ်။",
            ],
          },
          {
            heading: "Single-Branch Client တွေ မပျက်ဘဲ Rollout လုပ်ခြင်းနဲ့ Branch Archive စည်းမျဉ်း",
            paragraphs: [
              "Web နဲ့ Mobile client အားလုံးကို တစ်စက္ကန့်တည်းမှာ update တင်ဖို့ မဖြစ်နိုင်ပါဘူး။ အဲဒါကြောင့် tenant တစ်ခုမှာ active branch ၁ ခုတည်းပဲ ရှိနေသေးသရွေ့ branch header မပါတဲ့ single-branch client request တွေကို ဆက်လက်လက်ခံပေးထားနိုင်ပါတယ်။ ဒုတိယ branch အသစ်ဖွင့်လိုက်တာနဲ့ branch မပါတဲ့ operational mutation တွေကို မှားယွင်းတဲ့ branch ထဲ တိတ်တဆိတ်မသိမ်းဘဲ ရှင်းလင်းတဲ့ BRANCH_REQUIRED error ပြန်ပေးတာ ပိုစိတ်ချရပါတယ်။",
              "ပိတ်လိုက်တဲ့ ဆိုင်ခွဲတစ်ခုကို archive လုပ်တဲ့အခါမှာလည်း stock လက်ကျန်ရှိနေတာ၊ open visit ရှိနေတာ၊ pending booking ဒါမှမဟုတ် active shift ကျန်နေသေးတာမျိုး ရှိနေရင် archive ခွင့်မပြုသေးဘဲ အရင်ရှင်းလင်း (သို့မဟုတ် audited stock transfer လုပ်) ပြီးမှ archive လုပ်ခွင့်ပေးတာက ငွေစာရင်းနဲ့ stock စာရင်း မပျက်အောင် ကာကွယ်ပေးနိုင်ပါတယ်။",
            ],
          },
          {
            heading: "Multi-Branch စနစ်မှာ Offline Reception Queue ကို လုံခြုံအောင် ထိန်းသိမ်းခြင်း",
            paragraphs: [
              "Front-desk reception app တွေမှာ အင်တာနက် ခဏပြတ်သွားချိန် check-in နဲ့ အရောင်းတွေ ဆက်လုပ်နိုင်အောင် offline queue ထားလေ့ရှိပါတယ်။ Multi-branch ဖြစ်လာတဲ့အခါ queued action တိုင်းမှာ tenant ID၊ branch ID၊ actor ID နဲ့ idempotency key ဆိုတဲ့ context ၄ ခုလုံးကို အတူသိမ်းထားသင့်ပါတယ်။",
              "အင်တာနက် ပြန်ရလို့ queue ကို replay လုပ်တဲ့အခါ server က လက်ရှိ signed-in actor ရဲ့ permission ကို ပြန်စစ်ပြီး target branch က active ဖြစ်နေသေးကြောင်း အတည်ပြုပေးရပါတယ်။ Offline ဖြစ်နေတုန်း ဝန်ထမ်းရဲ့ permission ပြန်ရုပ်သိမ်းခံရတာ ဒါမှမဟုတ် branch archive ဖြစ်သွားတာ ရှိခဲ့ရင် တခြား branch ဆီ အလိုအလျောက် မရွှေ့ဘဲ review လုပ်ဖို့ သပ်သပ်ရပ်ရပ် reject ပြန်ပေးတာ ပိုလုံခြုံပါတယ်။",
            ],
            callout: {
              label: "Rollout အကြံပြုချက်",
              body: "Multi-branch ဖွင့်ခွင့်ကို platform-level feature flag နဲ့ ထိန်းထားပြီး production မတင်ခင် staging data ပေါ်မှာ backfill migration နဲ့ reconciliation audit ကို အရင်စမ်းသပ်ထားသင့်ပါတယ်။",
            },
          },
        ],
      },
    },
  },
  {
    slug: "separating-booking-payment-and-payout-lifecycles",
    date: "2026-11-28",
    category: "System Design",
    tags: ["DDD", "Bounded Contexts", "Hospitality", "Architecture"],
    content: {
      en: {
        title:
          "Why Booking Status, Payment Status & Payout Status Should Never Share One Enum",
        excerpt:
          "Stuffing stay progression, payment verification, refunds, and partner payouts into a single booking status column creates an unmaintainable web of edge cases. Here is how bounded contexts and clean domain language keep hospitality marketplaces sane.",
        readTime: "9 min read",
        sections: [
          {
            heading: "How a single status enum quietly breaks a booking platform",
            paragraphs: [
              "Early in a booking or marketplace project, putting everything into one status column feels natural: PENDING, PAID, CONFIRMED, REFUNDED, CANCELLED. Within a few months, reality starts fighting that single enum.",
              "What happens when a hotel confirms a walk-in guest who will pay at check-in? Is the status CONFIRMED or UNPAID? What happens when a guest cancels after paying and awaits a reimbursement — is the booking CANCELLED or REFUND_PENDING? What happens when the stay already checked out, yet the platform has not yet transferred the payout batch to the hotel?",
              "Every time you squeeze three independent business lifecycles into one column, every query in your codebase fills up with brittle lists of statuses and subtle bugs appear whenever a new state is added.",
            ],
            diagram: {
              id: "bounded-contexts-booking",
              caption:
                "Separating Booking Lifecycle, Payment State, and Platform Settlement into distinct state models prevents status-enum explosion and keeps platform-collected money separate from front-desk cash.",
            },
          },
          {
            heading: "Three distinct lifecycles that move on their own clocks",
            paragraphs: [
              "In hospitality platforms, modeling three separate lifecycles clarifies the entire system overnight. First, the Booking Lifecycle tracks the physical stay itself: Requested → Awaiting Payment → Confirmed → Checked In → Checked Out (or terminal outcomes like Rejected, Expired, Cancelled, or No-Show).",
              "Second, Payment State tracks whether the traveler's obligation is Not Due, Due, or Verified via the online payment gateway — with Reimbursements tracked as their own explicit Required / Completed process whenever an eligible cancellation occurs.",
              "Third, Platform Settlement & Payouts track money flow between the marketplace and the partner property: an immutable Platform Collection record created once when gateway funds are verified, contributing its locked payout snapshot to a partner payout batch.",
            ],
            bullets: [
              "A Booking Request does not reserve room inventory yet; inventory is held temporarily during Awaiting Payment and committed once Confirmed or Checked In.",
              "Direct Bookings entered by hotel staff (walk-in or phone stays) can start immediately as Confirmed after an atomic per-night capacity check — even when payment is collected at the front desk.",
              "Hotel staff see read-only marketplace settlement and payout status so platform-collected funds are never confused with property front-desk cash.",
            ],
          },
          {
            heading: "Per-night peak capacity checks vs. naive stay sums",
            paragraphs: [
              "A classic hospitality inventory bug happens when availability checks sum the number of booked rooms across every reservation that overlaps [checkIn, checkOut) instead of computing the peak occupancy per individual night.",
              "Suppose a room type has 2 total rooms. Booking A occupies 1 room on Dec 10–11, and Booking B occupies 1 room on Dec 11–12. Those two bookings never overlap each other — only 1 room is used on Dec 10, and only 1 room is used on Dec 11. A naive sum counts 1 + 1 = 2 and falsely blocks Booking C for Dec 10–12 even though the second room is completely free both nights. Computing availability night by night inside an atomic transaction eliminates both false rejections and overbookings.",
            ],
          },
          {
            heading: "Append-only lifecycle events and clear ubiquitous language",
            paragraphs: [
              "Whenever a booking transitions from one state to another, appending an immutable Lifecycle Event — recording the actor, previous state, resulting state, reason, and timestamp — turns customer support and financial audits from guesswork into a two-second lookup.",
              "Pairing those clean boundaries with a shared domain glossary (agreed on by product, frontend, mobile, and backend engineers) means everyone calls the same concept by the exact same name instead of mixing up payment status, booking status, and payout status in tickets and code.",
            ],
            callout: {
              label: "Domain modeling takeaway",
              body: "When two processes can advance independently — like checking out of a room and receiving a monthly platform payout — give them separate state columns and separate tables from day one.",
            },
          },
        ],
      },
      my: {
        title:
          "Booking Status၊ Payment Status နဲ့ Payout Status ကို Enum တစ်ခုတည်းမှာ ဘာကြောင့် ရောမထားသင့်တာလဲ",
        excerpt:
          "Stay lifecycle၊ payment verification၊ reimbursement နဲ့ partner payout အားလုံးကို booking status column တစ်ခုတည်းထဲ စုထည့်လိုက်တဲ့အခါ ဘယ်လို edge case တွေ ရှုပ်ထွေးလာတတ်လဲနဲ့ Bounded Context ခွဲခြားဒီဇိုင်းဆွဲပုံကို မျှဝေထားပါတယ်။",
        readTime: "၉ မိနစ် ဖတ်ရန်",
        sections: [
          {
            heading: "Status Enum တစ်ခုတည်းထဲ အကုန်စုထည့်မိတဲ့အခါ ကြုံရတတ်တဲ့ အခက်အခဲ",
            paragraphs: [
              "Booking ဒါမှမဟုတ် marketplace project တစ်ခု စတင်တဲ့အခါ status column တစ်ခုတည်းထဲမှာ PENDING၊ PAID၊ CONFIRMED၊ REFUNDED၊ CANCELLED ဆိုပြီး အကုန်ထည့်လိုက်တာက ရိုးရှင်းသလို ထင်ရပါတယ်။ ဒါပေမဲ့ လအနည်းငယ်အတွင်း တကယ့် business scenario တွေနဲ့ တိုက်မိလာပါတယ်။",
              "ဥပမာ walk-in ဝင်လာပြီး check-in ကျမှ ငွေရှင်းမယ့် ဧည့်သည်ကို hotel က အတည်ပြုပေးလိုက်ရင် status ကို CONFIRMED ထားရမှာလား၊ UNPAID ထားရမှာလား။ ငွေရှင်းပြီးမှ cancel လုပ်လိုက်လို့ reimbursement စောင့်နေရတဲ့ booking ကို CANCELLED ထားရမှာလား၊ REFUND_PENDING ထားရမှာလား။ ဧည့်သည် check-out ထွက်သွားပြီဖြစ်ပေမဲ့ hotel ဆီ payout မလွှဲရသေးတဲ့ အခြေအနေကို ဘယ်လိုပြမလဲ။",
              "တစ်ခုနဲ့တစ်ခု သီးခြားလည်ပတ်နေတဲ့ business lifecycle ၃ ခုကို column တစ်ခုတည်းထဲ ညှပ်ထည့်လိုက်တဲ့အခါ codebase ထဲက query တိုင်းမှာ status array အရှည်ကြီးတွေ စစ်နေရပြီး state အသစ်တစ်ခုထည့်တိုင်း မထင်မှတ်တဲ့ bug တွေ ပေါ်လာတတ်ပါတယ်။",
            ],
            diagram: {
              id: "bounded-contexts-booking",
              caption:
                "Booking Lifecycle၊ Payment State နဲ့ Platform Settlement တို့ကို သီးခြား model တွေအဖြစ် ခွဲခြားထားပုံ။ Platform က ကောက်ခံထားတဲ့ငွေနဲ့ Hotel Front-Desk ငွေသားစာရင်း မရောအောင် ကာကွယ်ပေးပါတယ်။",
            },
          },
          {
            heading: "ကိုယ်ပိုင်အချိန်ဇယားနဲ့ ရွေ့လျားနေတဲ့ Lifecycle ၃ ခု",
            paragraphs: [
              "Hospitality platform တွေမှာ lifecycle ၃ ခုကို သီးခြားခွဲခြားလိုက်တာနဲ့ စနစ်တစ်ခုလုံး အရမ်းရှင်းလင်းသွားပါတယ်။ ပထမတစ်ခုဖြစ်တဲ့ Booking Lifecycle က တကယ့်တည်းခိုမှုအဆင့်တွေကိုပဲ မှတ်တမ်းတင်ပါတယ် — Requested → Awaiting Payment → Confirmed → Checked In → Checked Out (သို့မဟုတ် Rejected, Expired, Cancelled, No-Show)။",
              "ဒုတိယတစ်ခုဖြစ်တဲ့ Payment State ကတော့ ဧည့်သည်ဘက်က ငွေပေးချေမှုအခြေအနေ (Not Due → Due → Gateway Verified) ကို သီးသန့်ထိန်းပြီး၊ cancel ဖြစ်လို့ ငွေပြန်အမ်းရမယ့် Reimbursement ကိုလည်း Required / Completed ဆိုပြီး သီးသန့် process အဖြစ် ထားရှိပါတယ်။",
              "တတိယတစ်ခုဖြစ်တဲ့ Platform Settlement & Payouts ကတော့ marketplace နဲ့ hotel ကြား ငွေစာရင်းရှင်းတမ်းကို ကိုင်တွယ်ပါတယ် — online payment အတည်ပြုပြီးတာနဲ့ immutable Platform Collection record တစ်ခု ဖန်တီးပြီး locked payout snapshot ကို partner payout batch ထဲ ပေါင်းထည့်ပေးပါတယ်။",
            ],
            bullets: [
              "Booking Request အဆင့်မှာ အခန်း inventory ကို မချန်ထားသေးဘဲ Awaiting Payment မှာ ခဏ hold လုပ်ပြီး Confirmed / Checked In ရောက်မှ အပြီးသတ် commit လုပ်တာ ပိုတိကျပါတယ်။",
              "Hotel ဝန်ထမ်းကိုယ်တိုင် ထည့်သွင်းတဲ့ Direct Booking (walk-in / phone) တွေက atomic capacity check အောင်တာနဲ့ Confirmed အဖြစ် တန်းစတင်နိုင်ပါတယ်။",
              "Hotel ဝန်ထမ်းတွေက platform settlement နဲ့ payout status ကို read-only အနေနဲ့ပဲ မြင်ရတဲ့အတွက် platform က ကောက်ခံထားတဲ့ငွေနဲ့ hotel front-desk cash စာရင်း ဘယ်တော့မှ မရောတော့ပါဘူး။",
            ],
          },
          {
            heading: "တစ်ညချင်းစီရဲ့ Peak Capacity စစ်ဆေးခြင်း vs. ရိုးရိုးပေါင်းတွက်ခြင်း",
            paragraphs: [
              "Hotel booking စနစ်တွေမှာ အတွေ့ရများတဲ့ inventory bug တစ်ခုက [checkIn, checkOut) ကာလနဲ့ ထိနေတဲ့ booking အားလုံးရဲ့ အခန်းအရေအတွက်ကို တစ်ခါတည်း ပေါင်းတွက်မိတာပါ။",
              "ဥပမာ အခန်းအမျိုးအစားတစ်ခုမှာ စုစုပေါင်း ၂ ခန်းရှိတယ်ဆိုပါစို့။ Booking A က ဒီဇင်ဘာ ၁၀–၁၁ (၁ ခန်း) နဲ့ Booking B က ဒီဇင်ဘာ ၁၁–၁၂ (၁ ခန်း) ယူထားရင် အဲဒီ ၂ ခုက တစ်ညမှ မထပ်ပါဘူး — ဒီဇင်ဘာ ၁၀ မှာ ၁ ခန်းပဲ သုံးထားသလို ဒီဇင်ဘာ ၁၁ မှာလည်း ၁ ခန်းပဲ သုံးထားတာပါ။ ရိုးရိုးပေါင်းတွက်မိရင် 1 + 1 = 2 ဆိုပြီး ဒီဇင်ဘာ ၁၀–၁၂ အတွက် Booking C ကို မှားယွင်းငြင်းပယ်မိနိုင်ပါတယ်။ တစ်ညချင်းစီရဲ့ peak occupancy ကို atomic transaction ထဲမှာ တွက်ပေးတာက အခန်းမလွတ်ဘဲ ပိုရောင်းမိတာရော၊ လွတ်နေရက်နဲ့ မှားငြင်းမိတာကိုပါ ကာကွယ်ပေးပါတယ်။",
            ],
          },
          {
            heading: "Append-Only Lifecycle Event တွေနဲ့ တူညီတဲ့ Domain Language",
            paragraphs: [
              "Booking တစ်ခု state ပြောင်းတိုင်း ဘယ်သူပြောင်းလဲ၊ အရင် state ကဘာလဲ၊ အခု state ကဘာလဲ၊ ဘာအကြောင်းကြောင့်လဲနဲ့ အချိန်အတိအကျကို append-only Lifecycle Event table ထဲ သိမ်းထားပေးရင် customer support နဲ့ ငွေစာရင်းစစ်ဆေးတဲ့အခါ စက္ကန့်ပိုင်းအတွင်း ပြန်ရှာနိုင်ပါတယ်။",
              "Product၊ frontend၊ mobile နဲ့ backend team အားလုံး တူညီတဲ့ domain glossary တစ်ခုတည်းကို သုံးစွဲတဲ့အခါ ticket တွေနဲ့ code ထဲမှာ booking status၊ payment status နဲ့ payout status တွေ ရောထွေးသွားတာမျိုး မရှိတော့ပါဘူး။",
            ],
            callout: {
              label: "Domain Modeling မှတ်ချက်",
              body: "Business process နှစ်ခုက တစ်ခုနဲ့တစ်ခု မမှီခိုဘဲ သီးခြားရွေ့လျားနိုင်တယ် (ဥပမာ check-out ထွက်ခြင်းနဲ့ လစဉ် payout ရရှိခြင်း) ဆိုရင် အစကတည်းက သီးခြား state column နဲ့ သီးခြား table ခွဲထားတာ ရေရှည်အတွက် အများကြီးပိုကောင်းပါတယ်။",
            },
          },
        ],
      },
    },
  },
];
