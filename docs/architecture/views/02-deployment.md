# Deployment architecture | Execution environments

## DEP-01 — Local development and verification

**Concern:** Execution environments and runtime ownership.\
**Status:** Implemented; Phase 1 production verification passed. Wrangler edge-runtime verification remains open.

```mermaid
flowchart TB
    subgraph Machine["Deployment node: developer workstation"]
        subgraph Build["Execution environment: Node.js / npm"]
            Source["Tracked source, scripts and lockfile"]
            Compile["TypeScript checking, Babel, Tailwind"]
            Render["Eleventy, Lightning CSS, Parse5 optimiser"]
            Tests["Node test runner, validators, Playwright runner"]
            Reference["Isolated Eleventy reference build"]
            Source --> Compile
            Compile --> Render
            Source --> Render
            Tests --> Reference
        end
        Stage[(".build/public - intermediate artefacts")]
        Output[("_src - published files")]
        Temp[(".build/reference-* - temporary output")]
        Compile --> Stage
        Stage --> Render
        Render --> Output
        Reference --> Temp
        Tests -->|Compare, do not mutate| Output
        Tests -->|Compare and clean up| Temp
        Dev["Eleventy development server"]
        Py["Python static HTTP server<br/>Production browser verification"]
        Edge["Wrangler, Miniflare, Workerd<br/>Edge development - pending verification"]
        Output --> Dev
        Output --> Py
        Output --> Edge
        Browser["Execution environment: browser<br/>Native JS, DOM, CSS and Fetch"]
        Dev -->|Local HTTP| Browser
        Py -->|Local HTTP| Browser
        Edge -.->|Local edge HTTP| Browser
        Tests -->|Browser automation| Browser
    end
```

`npm run test:production` builds and validates `_src`, runs service tests against compiled staging JS, and executes browser tests against `_src`. The Python server does not simulate Cloudflare routing, caching or Functions. The reference build executes in an isolated workspace; checksum verification confirmed production artefact integrity.

## DEP-02 — Target production deployment topology

**Concern:** Hosting boundaries, artefact placement and deployment ownership.\
**Status:** Target; provider provisioning and bindings are not verified.

```mermaid
flowchart TB
    User["Deployment node: learner device<br/>Web browser"]
    subgraph CF["Deployment node: Cloudflare network - target"]
        Pages["Cloudflare Pages<br/>Static _src artefacts"]
        Edge["Pages Functions<br/>Worker runtime - proposed"]
        R2[("R2 public catalogue bucket<br/>Published JSON")]
        CDN["Public media delivery"]
        Rules["TLS, cache and security configuration"]
        Rules -.-> Pages
        Rules -.-> Edge
    end
    subgraph Google["Deployment node: Google Cloud - target"]
        CloudRun["Cloud Run<br/>Spring Boot / Thymeleaf container"]
        Admin["Admin application and publisher<br/>Deployment unit undecided"]
        SQL[("Cloud SQL for PostgreSQL")]
        CloudRun -.->|Authenticated DB connection| SQL
        Admin -.->|Authorised records| SQL
    end
    GH["GitHub source repository"]
    Build["Cloudflare Pages build environment<br/>npm install and npm run build"]
    GH -.->|Source integration| Build
    Build -.->|Publishes _src| Pages
    User -.->|HTTPS HTML, CSS, JS| Pages
    User -.->|HTTPS public catalogue - candidate| R2
    User -.->|HTTPS media| CDN
    User -.->|HTTPS controlled operations| Edge
    User -.->|HTTPS authenticated application| CloudRun
    Admin -.->|Scoped publishing credentials| R2
```

Node.js, TypeScript compiler, Babel, Eleventy and build validators are not production browser dependencies. Environment hostnames, cloud regions, credential management, bucket permissions, preview environments and edge routing remain deployment configuration decisions. Cloudflare build install policy must be verified against the configured build environment.
