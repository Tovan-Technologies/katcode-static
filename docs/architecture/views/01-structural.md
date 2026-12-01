# Structural architecture | C4-style views

## CTX-01 — System context

**Concern:** System boundary and external stakeholder interactions.\
**Audience:** Product, architecture and engineering.\
**Status:** Public website implemented; remaining interactions are target capabilities.

```mermaid
flowchart LR
    Visitor["Person: public visitor or learner"]
    Staff["Person: platform administrator"]
    KC["Software system: KATCODE<br/>Learn programming logic, explore courses and projects"]
    Git["External system: GitHub<br/>Source control and delivery integration"]
    Cloud["External platform: Cloudflare<br/>Target public hosting and object delivery"]
    GCP["External platform: Google Cloud<br/>Target application hosting and managed database"]
    Visitor -->|Browse public website| KC
    Staff -.->|Manage published content and platform| KC
    Git -->|Holds source repository| KC
    KC -.->|Uses managed edge services| Cloud
    KC -.->|Uses managed application services| GCP
    classDef target fill:#F3F4F6,stroke:#64748B,stroke-dasharray:5 5,color:#334155;
    class Cloud,GCP target;
```

CTX-01 defines the system boundary. CNT-01 decomposes the system into application and storage responsibilities. External provider integrations are target-state relationships.

## CNT-01 — Logical container architecture

**Concern:** Independently executable applications and data stores.\
**Status:** Implemented frontend; target application and infrastructure containers.

```mermaid
flowchart TB
    V["Person: visitor / learner"]
    A["Person: administrator"]
    subgraph K["KATCODE software system"]
        Static["Container: public website artefacts<br/>HTML, CSS, JS - implemented build"]
        Browser["Container: public browser application<br/>Native JS modules - implemented"]
        App["Container: learning application<br/>Spring Boot, Thymeleaf - planned"]
        Admin["Container: admin application - planned"]
        Fn["Container: edge functions - planned"]
        DB[("Data store: PostgreSQL<br/>Authoritative records - planned")]
        R2[("Data store: R2<br/>Published public JSON - planned")]
        Media[("Data store: public media<br/>CDN origin - planned")]
    end
    V -->|Loads and interacts| Browser
    Static -->|Supplies HTML and assets| Browser
    Browser -.->|HTTPS GET JSON, credentials omitted| R2
    Browser -.->|HTTPS media| Media
    Browser -.->|HTTPS session, checkout| App
    Browser -.->|HTTPS controlled submissions| Fn
    V -.->|Authenticated learning| App
    A -.->|Content administration| Admin
    Admin -.->|Transactional edits| DB
    Admin -.->|Publish validated public representation| R2
    App -.->|Authorised reads and writes| DB
    classDef current fill:#E7F5ED,stroke:#26754A,color:#163D29;
    classDef target fill:#F3F4F6,stroke:#64748B,stroke-dasharray:5 5,color:#334155;
    class Static,Browser current;
    class App,Admin,Fn,DB,R2,Media target;
```

Direct R2 delivery and delivery through a Pages Functions endpoint remain candidate alternatives. The public GET path represents direct delivery as a candidate topology. CDN origin and bucket topology require an architecture decision.

## CMP-01 — Public browser component responsibilities

**Concern:** Dependency direction within the browser container.\
**Status:** Implemented source relationships, external endpoint configuration unverified.\
**Evidence:** `src/ts/pages/`, `src/ts/components/`, `src/ts/services/`, `src/ts/models/`.

```mermaid
flowchart TB
    subgraph Browser["Container: public browser application"]
        Pages["Component: page controllers<br/>Landing, Learn, Projects, Hackathons"]
        Cards["Component: catalogue-card<br/>Shared card rendering"]
        DOM["Component: DOM utilities<br/>Safe text and template operations"]
        Catalog["Component: catalogue service<br/>Courses, modules and reusable validators"]
        Project["Component: project catalogue service"]
        Event["Component: hackathon catalogue service"]
        App["Component: application service<br/>Session and checkout"]
        Notify["Component: notification service"]
        CDN["Component: CDN URL resolver"]
        HTTP["Component: HTTP service<br/>URL policy, timeout, JSON and status"]
        Models["Compile-time contracts<br/>Catalogue, Project, Hackathon"]
        Pages -->|Renders| Cards
        Pages -->|Uses| DOM
        Pages -->|Loads typed data| Catalog
        Pages --> Project
        Pages --> Event
        Project -->|Reuses validation functions| Catalog
        Event -->|Reuses validation functions| Catalog
        Catalog -->|Requests JSON| HTTP
        App --> HTTP
        Notify --> HTTP
        Notify -->|Uses application origin| App
        CDN -->|Resolves endpoint| HTTP
        Catalog -->|Type imports| Models
        Project -->|Type imports| Models
        Event -->|Type imports| Models
    end
    HTTP -.->|Fetch API| Endpoint["Configured external or same-origin endpoints"]
```

Model imports represent compile-time dependencies. This component view covers principal responsibilities and dependencies; individual page integrations are defined by the corresponding controllers.
