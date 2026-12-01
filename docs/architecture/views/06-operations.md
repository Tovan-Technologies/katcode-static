# Operations architecture | Release and recovery

## OPS-01 — Release approval and rollback

**Concern:** Website release recovery independent of catalogue publication.\
**Status:** Proposed operational workflow; CI/CD and rollback procedure not yet configured.

```mermaid
flowchart TD
    Change["Source change"] --> PR["Review and automated verification"]
    PR --> Pass{"Quality gates pass?"}
    Pass -->|No| Fix["Correct source or dependency issue"]
    Fix --> PR
    Pass -->|Yes| Preview["Build and verify deployment candidate"]
    Preview --> Review{"Release approved?"}
    Review -->|No| Fix
    Review -->|Yes| Deploy["Activate website deployment"]
    Deploy --> Smoke["Check critical public routes and catalogue contracts"]
    Smoke --> Healthy{"Healthy?"}
    Healthy -->|Yes| Record["Record source revision and deployment identity"]
    Healthy -->|No| Rollback["Restore previous compatible website deployment"]
    Rollback --> SmokeAfter["Recheck critical flows and record incident"]
```

Rollback must preserve compatibility with the active catalogue schema. Hosting rollback mechanisms and release approval ownership remain operational design decisions. OPS-01 defines the target release workflow.

## OPS-02 — Monitoring and failure isolation

**Concern:** Subsystem failure detection, isolation and recovery.\
**Status:** Proposed; telemetry, alerting, retention and SLOs are not configured.

```mermaid
flowchart LR
    subgraph Signals["Potential telemetry sources"]
        Static["Public website availability"]
        Catalog["Catalogue HTTP and schema failures"]
        Publish["Publisher success and release age"]
        App["Application and controlled endpoint errors"]
    end
    Static --> Collect["Approved telemetry collection<br/>No credentials or unnecessary personal data"]
    Catalog --> Collect
    Publish --> Collect
    App --> Collect
    Collect --> Review["Alert evaluation and operator triage"]
    Review --> Category{"Failure domain"}
    Category -->|Website| SiteFix["Investigate deployment or restore known-good build"]
    Category -->|Catalogue| DataFix["Investigate source, cache, contract or publication"]
    Category -->|Application| AppFix["Investigate API, database or verification provider"]
    SiteFix --> Verify["Confirm recovery and record findings"]
    DataFix --> Verify
    AppFix --> Verify
```

Service-level objectives, alert thresholds, telemetry retention and incident ownership remain open operational requirements. Quantitative targets require baseline measurements and approval.
