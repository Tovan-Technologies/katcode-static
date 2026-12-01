# KATCODE | Architecture and Engineering Diagrams

**Milestone:** Phase 1 — Production frontend build infrastructure  
**Baseline:** 1 December 2026  
**Scope:** Public website (`katcode-ui`) and planned platform integrations

The solid connections describe implemented software or established source relationships; dashed connections describe planned integrations or external delivery not yet verified. Diagram colours are documentation conventions, not brand tokens. The repository, lockfile and CSS remain authoritative; these diagrams are a milestone snapshot, not a build-time inventory.

## 1. System context and deployment architecture

```mermaid
flowchart TB
    accTitle: KATCODE system context
    V["Public visitors and learners"]
    A["Platform administrators"]
    subgraph Web["Implemented frontend"]
        Site["KATCODE public website<br/>Static HTML, CSS, native JavaScript"]
        Svc["Browser services and validation"]
        Site --> Svc
    end
    subgraph Cloud["Cloudflare - target infrastructure"]
        Pages["Pages - static hosting"]
        Edge["DNS, TLS, cache and security controls"]
        R2[("R2 - published catalogues")]
        CDN["Public media CDN"]
        Fn["Pages Functions - controlled operations"]
    end
    subgraph Backend["Application - planned"]
        App["app.katcode.co.za<br/>Spring Boot and Thymeleaf on Cloud Run"]
        Admin["Admin application"]
        Pub["Catalogue publishing service"]
        DB[("PostgreSQL / Cloud SQL<br/>Authoritative records")]
        AI["Spring AI"]
        Admin -.-> Pub
        Pub -.->|Read published records| DB
        Admin -.-> DB
        App -.-> DB
        App -.-> AI
    end
    V --> Site
    V -.-> Edge
    Edge -.-> Pages
    Pages -.->|Serve generated output| Site
    Svc -.->|Public HTTPS JSON| R2
    Svc -.->|Asset URLs| CDN
    Svc -.-> Fn
    Svc -.-> App
    A -.-> Admin
    Pub -.->|Publish JSON snapshots| R2
    classDef current fill:#E7F5ED,stroke:#26754A,color:#163D29;
    classDef planned fill:#F3F4F6,stroke:#64748B,color:#334155,stroke-dasharray:5 5;
    class Site,Svc current;
    class Pages,Edge,R2,CDN,Fn,App,Admin,Pub,DB,AI planned;
```

R2 delivery topology, bucket names, credentials, bindings and publishing consistency strategy remain Phase 2 decisions. PostgreSQL is the intended source of truth; R2 is a published representation, not another independently edited database.

## 2. Technology stack, execution environments and rationale

```mermaid
flowchart TB
    subgraph Source["Authoring - developer workstation"]
        HTML["HTML - semantic structure"]
        CSS["Custom CSS - bespoke brand and motion"]
        TW["Tailwind CSS - reusable utilities"]
        TS["TypeScript - typed application contracts"]
        JSON["JSON - structured configuration"]
    end
    subgraph Build["Build time - Node.js and npm"]
        TSC["tsc --noEmit - type safety"]
        Babel["Babel - emit browser ES modules and minify"]
        CLI["Tailwind CLI - compile utility stylesheet"]
        E["Eleventy - static generation and shared rendering"]
        L["Lightning CSS - optimise custom stylesheets"]
        P["Parse5 - compare HTML document structures"]
        O["KATCODE HTML optimiser - safe compression"]
    end
    subgraph Runtime["Runtime - visitor browser"]
        Native["Native JavaScript ES modules"]
        DOM["DOM APIs - rendering and interaction"]
        Fetch["Fetch and AbortController - HTTP and timeouts"]
        Theme["MatchMedia - OS theme detection"]
        Styles["CSS - layout, themes and animation"]
        Native --> DOM
        Native --> Fetch
        Native --> Theme
    end
    TS --> TSC
    TS --> Babel --> Native
    TW --> CLI --> Styles
    HTML --> E
    JSON --> E
    CSS --> E --> L --> Styles
    E --> O
    P --> O
    O --> DOM
    subgraph QA["Development and verification"]
        Prettier["Prettier - formatting"]
        Playwright["Playwright - browser regression tests"]
        NodeTest["Node test runner and assert - service tests"]
        Python["Python HTTP server - serve production output for tests"]
        Audit["npm audit - known dependency vulnerabilities"]
        Validators["Custom validators - routes, assets, legal and output integrity"]
    end
    subgraph Delivery["Delivery tooling"]
        Git["Git - version history"]
        GH["GitHub - repository"]
        Wrangler["Wrangler - local edge development and deployment tooling"]
        MF["Miniflare - local Cloudflare simulation"]
        Workerd["workerd - Workers execution runtime"]
        Pages["Cloudflare Pages - target hosting"]
        Git --> GH
        Wrangler --> MF --> Workerd
        GH -.-> Pages
    end
    Playwright --> Python
    Validators --> O
```

The public browser does not require React, DCLogic, Eleventy, Node.js or the TypeScript compiler. TypeScript types are erased during compilation; runtime JSON checks remain necessary. Wrangler is installed for edge development, not required by the static production build. Local Wrangler runtime compatibility and lifecycle-script approvals remain to be reviewed.

## 3. Dependency architecture

```mermaid
flowchart LR
    Root["katcode-ui / package.json"]
    Root --> Build["Build-time devDependencies"]
    Root --> QA["Quality devDependencies"]
    Root --> Edge["Edge devDependencies"]
    Build --> E["@11ty/eleventy 3.1.8"]
    E --> DS["@11ty/eleventy-dev-server 2.1.2"]
    Build --> B["@babel/cli and @babel/core"]
    Build --> BP["@babel/preset-env and @babel/preset-typescript"]
    Build --> TS["typescript"]
    Build --> TW["tailwindcss and @tailwindcss/cli"]
    Build --> LC["lightningcss"]
    Build --> P["parse5"]
    QA --> PT["prettier"]
    QA --> PW["@playwright/test"]
    Edge --> W["wrangler 4.169.1"]
    W --> M["miniflare 5.20261127.1-beta"]
    DS --> WS["ws 8.23.1<br/>Patched and deduplicated"]
    M --> WS
    Root --> Override["Scoped override: miniflare.ws = 8.23.1"]
    Override -.-> WS
    Root --> Lock["package-lock.json - complete resolved graph"]
    classDef secure fill:#E7F5ED,stroke:#26754A,color:#163D29;
    class WS secure;
```

This is a selective dependency graph, not an exhaustive npm tree. The confirmed post-remediation audit reported zero known vulnerabilities. Keep the scoped override until a compatible upstream fix is verified; do not use forced major downgrades as a routine remediation. Generate the complete current tree with `npm ls --all --json` when needed.

## 4. Public sitemap

```mermaid
flowchart TB
    Home["Home / "]
    Home --> Catalogue["Learning and building"]
    Home --> Info["Platform information"]
    Home --> Legal["Legal"]
    Home --> Utility["Utility and profile"]
    Home --> Account["Application access"]
    Catalogue --> Learn["Learn /learn/"]
    Catalogue --> Projects["Projects /projects/"]
    Catalogue --> Hackathons["Hackathons /hackathons/"]
    Info --> About["About /about/"]
    Info --> Pricing["Pricing /pricing/"]
    Info --> Contact["Contact /contact/"]
    Info --> FAQ["FAQ /faq/"]
    Legal --> Terms["Terms of Use /terms/"]
    Legal --> Privacy["Privacy Policy /privacy/"]
    Legal --> Cookies["Cookie Policy /cookies/"]
    Legal --> Refunds["Refund Policy /refunds/"]
    Utility --> Profile["Public Profile /public-profile/"]
    Utility --> Notify["Notifications /notifications/"]
    Utility --> Maint["Maintenance /maintenance/"]
    Utility --> Error["Not found /404.html"]
    Account -.-> Login["app.katcode.co.za/auth/login"]
    Account -.-> Signup["/sign-up - reserved route"]
    classDef external fill:#F3F4F6,stroke:#64748B,color:#334155,stroke-dasharray:5 5;
    class Login,Signup external;
```

This is a conceptual grouping of routes, not a claim that every page links directly from the home page. The generated HTML inventory is discovered automatically by the reference-build validator. Reserved routes are not implemented pages.

## 5. Development repository structure

```mermaid
flowchart LR
    Root["katcode-ui/"]
    Root --> Src["src/"]
    Root --> Scripts["scripts/"]
    Root --> Tests["tests/"]
    Root --> Docs["docs/"]
    Root --> Config["Root configuration"]
    Root --> Generated["Local generated workspaces"]
    Src --> Pages["pages/"]
    Pages --> Templates["index.11ty.js and markup.html<br/>shell.json / styles.11ty.js where applicable"]
    Src --> Rendering["rendering/"]
    Rendering --> Helpers["Page constructors, public-head-transform,<br/>public-styles, shared-browser, resolve-css, landing-palette"]
    Src --> Includes["_includes/fragments/"]
    Includes --> H["html/ - reusable head, header and footer"]
    Includes --> C["css/ - shared styles and design tokens"]
    Src --> CSS["css/ - page-specific CSS"]
    Src --> TS["ts/"]
    TS --> Components["components/"]
    TS --> Models["models/"]
    TS --> Controllers["pages/"]
    TS --> Services["services/"]
    TS --> Shared["shared/"]
    TS --> Utilities["utilities/"]
    Src --> Assets["assets/"]
    Assets --> Media["brand/, fonts/, videos/, images/"]
    Media --> Shapes["images/shapes/ and page media"]
    Src --> Data["config/catalogue-endpoints.json"]
    Scripts --> Build["build/"]
    Scripts --> Validate["validation/"]
    Tests --> Browser["browser/"]
    Tests --> ServiceTests["services/"]
    Docs --> Arch["architecture/diagrams.md"]
    Config --> Pkg["package.json and package-lock.json"]
    Config --> Cfg["Eleventy, Babel, TypeScript and Playwright configs<br/>main.css"]
    Generated --> Node["node_modules/"]
    Generated --> Stage[".build/"]
    Generated --> Prod["_src/"]
    Generated --> Backup[".katcode-backups/"]
    classDef local fill:#F3F4F6,stroke:#64748B,color:#334155,stroke-dasharray:5 5;
    class Generated,Node,Stage,Prod,Backup local;
```

## 6. Production deployment structure

```mermaid
flowchart LR
    Prod["_src/ - deployment root"]
    Prod --> Root["index.html and 404.html"]
    Prod --> Routes["Generated route directories<br/>learn/, projects/, hackathons/, other pages"]
    Routes --> Page["index.html per directory route"]
    Prod --> CSS["css/"]
    CSS --> Local["Optimised page-specific CSS"]
    CSS --> Palette["landing-palette.css"]
    CSS --> Shared["shared/"]
    Shared --> SharedFiles["fonts.css, public-theme.css, public-header.css,<br/>public-footer.css, information-shell.css, legal.css"]
    Prod --> Assets["assets/"]
    Assets --> Static["brand/, images/, videos/, fonts/"]
    Assets --> Build["build/"]
    Build --> Tailwind["css/tailwind.css"]
    Build --> JS["js/ - emitted browser modules"]
    JS --> Modules["components/, models/, pages/, services/, shared/, utilities/"]
    Prod -.-> Host["Cloudflare Pages - target"]
    subgraph Excluded["Not deployed as source"]
        Dev["src/, scripts/, tests/, docs/"]
        Tooling["node_modules/, .build/, backups, root build configs"]
    end
    classDef excluded fill:#F3F4F6,stroke:#64748B,color:#334155,stroke-dasharray:5 5;
    class Dev,Tooling excluded;
```

Compiled type-only model modules may be empty; their TypeScript definitions are not delivered as runtime types. The diagram shows output categories rather than guaranteeing that every directory always contains files.

## 7. Production build pipeline

```mermaid
flowchart TD
    Start(["npm run build"]) --> Clean["clean:output - clean deployment root safely"]
    Clean --> Prepare["build:prepare - prepare .build/public"]
    Prepare --> Types["check:types - tsc --noEmit"]
    Types --> Gate{"Types valid?"}
    Gate -->|No| Fail(["Build fails with non-zero exit"])
    Gate -->|Yes| Babel["build:js:production - Babel minified emission"]
    Babel --> JS[".build/public/js/"]
    JS --> TW["build:css - Tailwind CLI"]
    TW --> CSS[".build/public/css/tailwind.css"]
    CSS --> E["build:site - Eleventy"]
    Templates["Templates, fragments, rendering helpers and config"] --> E
    Assets["Source static assets"] --> E
    E --> Out["_src/ - generated output"]
    Out --> LC["build:css:optimise - Lightning CSS"]
    LC --> HTML["build:html:optimise - shared HTML optimiser"]
    HTML --> Integrity{"Parse5 signatures preserved?"}
    Integrity -->|No| Fail
    Integrity -->|Yes| Report["report:build - output sizes and gzip estimate"]
    Report --> Ready(["Production output ready"])
    classDef good fill:#E7F5ED,stroke:#26754A,color:#163D29;
    classDef bad fill:#FFF0F0,stroke:#B91C1C,color:#7F1D1D;
    class Ready good;
    class Fail bad;
```

Every command is chained with failure propagation. The HTML optimiser preserves document structure and avoids rewriting inline scripts, text content and attribute values. Tailwind output is already minified; Lightning CSS optimises the custom stylesheet output.

## 8. Rendering and component composition

```mermaid
flowchart TB
    E["Eleventy .11ty.js template"] --> C["Page constructor"]
    Markup["Page-specific markup or shell"] --> C
    Header["Shared header fragment"] --> C
    Footer["Shared footer fragment"] --> C
    Config["Endpoint configuration"] --> C
    Styles["public-styles.cjs - stylesheet links"] --> C
    JS["Compiled page and shared browser scripts"] --> C
    C --> HTML["Assembled HTML"]
    HTML --> Transform["Eleventy public-head transform"]
    URL["this.page.url - logical identity"] --> Transform
    Head["Shared head fragment, favicon and title overrides"] --> Transform
    Transform --> Output["Generated page"]
    Output --> Browser["Browser runtime"]
    Browser --> Controllers["Page controllers"]
    Browser --> Shared["Shared header and theme controllers"]
    Controllers --> Components["Reusable catalogue cards and DOM utilities"]
    Controllers --> Loaders["Loader components - used when required"]
    CSSFragments["CSS fragments"] --> Resolver["resolve-css.cjs / stylesheet templates"]
    Resolver --> Published["Published custom stylesheets"]
    Published --> Browser
```

The head transform uses logical page URLs rather than deployment directory names. Newly rendered HTML pages can retain source titles when no override exists. Passthrough HTML is validated by the reference build but is not transformed. The reusable page loader is not globally injected.

## 9. Browser application architecture

```mermaid
flowchart TB
    subgraph Presentation["Page controllers"]
        Landing["Landing"]
        Learn["Learn"]
        Projects["Projects"]
        Events["Hackathons"]
        Other["Other public pages"]
    end
    subgraph UI["Shared UI"]
        Cards["Catalogue cards"]
        DOM["DOM and interaction utilities"]
        Theme["Public theme and header"]
    end
    subgraph Services["Service layer"]
        Catalogue["catalogue.service.ts"]
        Project["project-catalogue.service.ts"]
        Hackathon["hackathon-catalogue.service.ts"]
        App["application.service.ts"]
        Notify["notification.service.ts"]
        CDN["cdn.service.ts - asset URL resolution"]
        HTTP["http.service.ts - fetch, timeout, URL policy"]
    end
    subgraph Data["Contracts and runtime checks"]
        Models["Catalogue, Course, Module, Topic,<br/>Project, ProjectMilestone, Hackathon"]
        Validation["Schema, field, ID and reference validation"]
    end
    Landing --> Catalogue
    Learn --> Catalogue
    Projects --> Project
    Events --> Hackathon
    Landing --> Cards
    Learn --> Cards
    Projects --> Cards
    Cards --> DOM
    Other --> Theme
    Other -.->|Integration where required| App
    Other -.->|Integration where required| Notify
    Catalogue --> Models
    Project --> Models
    Hackathon --> Models
    Catalogue --> Validation
    Project --> Validation
    Hackathon --> Validation
    Catalogue --> HTTP
    Project --> HTTP
    Hackathon --> HTTP
    App --> HTTP
    Notify --> HTTP
    CDN -->|Uses endpoint resolution| HTTP
    HTTP -.-> R2[("Published catalogue endpoint - target R2")]
    HTTP -.-> API["Application API - integration pending"]
    CDN -.-> Media["Public CDN - integration pending"]
```

Public JSON requests omit credentials and reject redirects. The application session service includes credentials only for the configured application origin. HTTP errors and timeouts are propagated rather than silently converted into successful responses.

## 10. Quality gates and independent reference builds

```mermaid
flowchart TD
    Start(["Milestone verification"]) --> Install["npm ci"]
    Install --> Audit["npm audit"]
    Audit --> Format["npm run check:format"]
    Format --> Suite["npm run test:production"]
    Suite --> Build["Production build"]
    Build --> Static["Strict static checks"]
    Static --> Links["Links, reserved routes and page policies"]
    Static --> Assets["Asset integrity"]
    Static --> Native["Native output validation"]
    Native --> Reference["Independent Eleventy reference build"]
    Reference --> Guard["Verify isolated output destination"]
    Guard --> Temp[".build/reference-*/output/"]
    Temp --> Discover["Discover rendered and passthrough HTML"]
    Discover --> Compare["Optimise expected HTML and compare to _src"]
    Compare --> Cleanup["Remove temporary reference workspace"]
    Cleanup --> Gate{"Static checks pass?"}
    Links --> Gate
    Assets --> Gate
    Gate -->|No| Failed(["Verification failed"])
    Gate -->|Yes| Legal["Strict legal page checks"]
    Legal --> Service["Node service tests"]
    Service --> Browser["Playwright production regression tests"]
    Browser --> Server["Python HTTP server serves _src"]
    Server --> Result{"Regression tests pass?"}
    Result -->|Yes| Ready(["Verified milestone"])
    Result -->|No| Failed
    classDef good fill:#E7F5ED,stroke:#26754A,color:#163D29;
    classDef bad fill:#FFF0F0,stroke:#B91C1C,color:#7F1D1D;
    class Ready good;
    class Failed bad;
```

The reference validator discovers expected output using Eleventy itself and detects missing, unexpected or changed HTML. The milestone checksum check confirmed it did not modify production output. This does not prove Cloudflare-specific routing or edge-runtime compatibility; separate edge testing is pending.

## 11. Brand and design system

```mermaid
flowchart TB
    Brand["KATCODE - Logic Precedes Code"]
    Brand --> Reference["Landing page - authoritative visual reference"]
    Brand --> Identity["Visual identity"]
    Brand --> Direction["Art direction"]
    Brand --> System["Design implementation"]
    Identity --> Wordmark["Custom KATCODE wordmark"]
    Identity --> Type["Custom typography"]
    Identity --> Palette["Theme-aware colour palette"]
    Identity --> Shapes["Algorithm-inspired shapes"]
    Shapes --> Start(["Start"])
    Shapes --> Process["Process"]
    Shapes --> Decision{"Decision"}
    Shapes --> End(["End"])
    Direction --> Cinema["Cinematic composition and controlled motion"]
    Direction --> Editorial["Strong typography and intentional spacing"]
    Direction --> Logic["Same algorithm across programming languages"]
    Direction --> Controls["No arrow symbols in website links or buttons"]
    System --> CSS["Custom CSS - identity, layout and animation"]
    System --> TW["Tailwind - utility styling"]
    System --> Shared["Shared header, footer and catalogue cards"]
    System --> Pages["Page-specific layouts"]
    Pages --> Legal["Legal reading surfaces remain light"]
```

The language showcase communicates that logic remains consistent across languages; it does not enumerate available courses. Diagram connector arrows are architectural notation, not website control designs.

## 12. Palette and typography token architecture

```mermaid
flowchart TB
    Palette["KATCODE colour and typography system"]
    Palette --> Theme["public-theme.css - global theme"]
    Palette --> Cover["catalogue-base.css - shape tokens"]
    Palette --> TW["tailwind-theme.css - utility theme"]
    Palette --> Landing["landing.css and generated landing-palette.css"]
    Palette --> Legal["legal.css - legal reading treatment"]
    Palette --> Fonts["fonts.css and assets/fonts/ - typography source"]
    Theme --> Light["Light mode"]
    Theme --> Dark["Dark mode"]
    Light --> LT["Background, surface, foreground, border and action roles"]
    Dark --> DT["Corresponding dark-mode roles"]
    Cover --> S["--cv-start / --ink-start"]
    Cover --> P["--cv-process / --ink-process"]
    Cover --> D["--cv-decision / --ink-decision"]
    Cover --> E["--cv-end / --ink-end"]
    Cover --> Landing
    Legal --> LG["Specified light hero glow #12112A"]
    Legal --> DG["Specified dark hero glow #ECECF6"]
    Legal --> Read["Always-light reading surface"]
    style LG fill:#12112A,stroke:#12112A,color:#FFFFFF
    style DG fill:#ECECF6,stroke:#A5A5B5,color:#12112A
```

The two displayed hex values are previously specified legal-hero colours, not a verified complete brand palette. Exact live CSS values, typeface names, font weights and spacing tokens must be extracted from the current source before publishing a definitive swatch sheet. Semantic role names here describe responsibilities rather than claiming exact CSS variable names (except the documented `--cv-*` and `--ink-*` tokens).

## 13. Theme lifecycle

```mermaid
stateDiagram-v2
    accTitle: Public website theme lifecycle
    [*] --> Initialisation
    Initialisation --> LightMode: System prefers light
    Initialisation --> DarkMode: System prefers dark
    LightMode --> DarkMode: OS preference changes
    DarkMode --> LightMode: OS preference changes
    note right of LightMode
        Apply light theme to public chrome.
        Legal reading surface remains light.
    end note
    note right of DarkMode
        Apply dark theme to public chrome.
        Legal reading surface remains light.
    end note
```

## 14. Catalogue request sequence

```mermaid
sequenceDiagram
    autonumber
    actor Visitor
    participant Page as Page controller
    participant Service as Catalogue service
    participant HTTP as Shared HTTP service
    participant Endpoint as Configured JSON endpoint
    Visitor->>Page: Open catalogue
    Page->>Page: Read endpoint configuration
    alt Endpoint missing
        Page-->>Visitor: Catalogue not available yet
    else Endpoint configured
        Page->>Service: Load catalogue
        Service->>HTTP: Resolve URL and request JSON
        HTTP->>Endpoint: GET without credentials
        alt Successful response
            Endpoint-->>HTTP: JSON
            HTTP-->>Service: Parsed unknown value
            Service->>Service: Validate schema and records
            alt Valid records
                Service-->>Page: Validated models
                Page-->>Visitor: Render catalogue components
            else Invalid records
                Service-->>Page: Reject response
                Page-->>Visitor: Error and retry state
            end
        else Network failure, timeout or HTTP error
            HTTP-->>Service: Request error
            Service-->>Page: Load failure
            Page-->>Visitor: Error and retry state
        end
    end
```

The course catalogue service currently retrieves courses and modules in parallel and verifies module-to-course references. The projects and featured hackathon services validate their respective payloads. The endpoint is intentionally storage-provider agnostic until R2 delivery is configured.

## 15. CI/CD and independent content publishing - target

```mermaid
flowchart LR
    subgraph Source["Source deployment - proposed workflow"]
        Dev["Developer"] --> Verify["Local production verification"]
        Verify --> Git["Git milestone / source commit"]
        Git --> GH["GitHub repository"]
        GH -.-> Build["Cloudflare build: locked install and npm run build"]
        Build -.-> Output["_src/"]
        Output -.-> Pages["Cloudflare Pages deployment"]
    end
    subgraph Content["Content deployment - planned"]
        Admin["Admin application"] -.-> DB[("PostgreSQL")]
        DB -.-> Publisher["Catalogue publisher"]
        Publisher -.-> R2[("R2 published JSON")]
    end
    User["Visitor browser"] -.-> Pages
    User -.->|Independent catalogue retrieval| R2
    classDef planned fill:#F3F4F6,stroke:#64748B,color:#334155,stroke-dasharray:5 5;
    class Build,Output,Pages,Admin,DB,Publisher,R2 planned;
```

Source changes require a website deployment. Ordinary catalogue changes should not. CI provider configuration, branch protection, security gates and content publication atomicity are not yet verified or implemented by this diagram.

## 16. Architectural decision rationale

```mermaid
flowchart LR
    Goals["Engineering goals"]
    Goals --> Perf["Performance"]
    Goals --> Maint["Maintainability"]
    Goals --> Scale["Scalability"]
    Goals --> Sec["Security"]
    Goals --> Cost["Cost control"]
    Goals --> Design["Visual identity"]
    Perf --> Static["Eleventy - pre-generated HTML"]
    Perf --> Native["Native browser APIs - no heavy framework runtime"]
    Perf --> Opt["Babel, Lightning CSS and safe HTML optimisation"]
    Maint --> Typed["TypeScript - static contracts"]
    Maint --> Shared["Shared fragments and components - avoid duplication"]
    Maint --> Services["Service layer - separate HTTP from UI"]
    Maint --> Format["Prettier - consistent source formatting"]
    Scale --> Discover["Dynamic output discovery - no fixed route count"]
    Scale --> R2["R2 - independently publish catalogues"]
    Sec --> Runtime["Runtime JSON validation and HTTP policy"]
    Sec --> Audit["Locked dependencies, audit and regression checks"]
    Sec --> WAF["Cloudflare security controls"]
    Cost --> Pages["Static edge hosting and object storage"]
    Cost --> Lean["Minimal necessary dependencies"]
    Design --> Custom["Custom CSS - preserve KATCODE identity"]
    Design --> Utilities["Tailwind CSS - utility consistency"]
    Design --> Brand["Custom typography, algorithm shapes and cinematic motion"]
    classDef planned fill:#F3F4F6,stroke:#64748B,color:#334155,stroke-dasharray:5 5;
    class R2,WAF,Pages planned;
```

## Maintenance rules

- Update architecture diagrams when responsibilities, execution environments or deployment boundaries change.
- Treat `package-lock.json` as the authoritative resolved dependency graph and generated output as the authoritative route inventory.
- Do not introduce a hardcoded diagram inventory into build or validation scripts.
- Derive exact visual tokens from source CSS rather than inventing swatches.
- Keep implemented and planned infrastructure distinguishable until integration is verified.

These Mermaid sources require no application dependency. GitHub can render Mermaid code fences in Markdown. Local renderer compatibility has not been tested in the repository; preview the diagrams before committing.
