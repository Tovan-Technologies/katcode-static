# Quality architecture | Scenarios and verification evidence

## QLT-01 — Quality requirements traceability

**Concern:** Link architecture decisions to demonstrable outcomes.\
**Status:** Phase 1 verification baseline; future acceptance thresholds remain proposed or open.

```mermaid
flowchart LR
    subgraph Goals["Quality attributes"]
        Q1["QLT-01A: Reproducibility"]
        Q2["QLT-01B: Maintainability"]
        Q3["QLT-01C: Output integrity"]
        Q4["QLT-01D: Security"]
        Q5["QLT-01E: Content independence"]
        Q6["QLT-01F: Visual consistency"]
    end
    Q1 --> Lock["ADR-003: Lockfile and controlled dependency resolution"]
    Q2 --> Discover["ADR-002: Independent output discovery"]
    Q3 --> Opt["ADR-001 / ADR-002: Static build and safe optimisation"]
    Q4 --> Validate["ADR-004: External data contract validation"]
    Q5 -.-> Pub["ADR-005: Published content consistency"]
    Q6 --> Brand["ADR-006: Shared design foundations"]
    Lock --> CI["Evidence: clean npm ci and audit"]
    Discover --> Ref["Evidence: reference output comparison"]
    Opt --> Check["Evidence: parser signature and production browser tests"]
    Validate --> Tests["Evidence: service contract tests"]
    Pub -.-> Pending["Acceptance: content changes without site build"]
    Brand --> Browser["Evidence: shared foundation and legal browser tests"]
```

| Scenario | Stimulus and environment                     | Expected response                                                                 | Evidence / measure                                               |
| -------- | -------------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| QLT-01A  | Clean checkout and locked install            | Same dependency resolution; build succeeds                                        | `npm ci`, `npm ls`, audit and regression checks; Phase 1: passed |
| QLT-01B  | Add a new generated or passthrough HTML page | Discovered without editing generic page inventory                                 | Reference discovery; future route test recommended               |
| QLT-01C  | Validate or optimise generated HTML          | Reference checks leave production untouched; optimiser preserves parsed structure | Phase 1 checksum comparison passed; parser-signature checks      |
| QLT-01D  | Invalid schema or missing course reference   | Reject catalogue rather than accept invalid data                                  | `tests/services/shared-services.test.mjs`                        |
| QLT-01E  | Publish an ordinary catalogue edit           | Public client reads new consistent content without website deploy                 | Phase 2 acceptance test; freshness threshold undecided           |
| QLT-01F  | Switch OS theme or visit legal page          | Shared chrome follows theme; legal reading surface stays light                    | Legal and shared browser tests; detailed contrast review pending |

Dependency audit evidence applies to the resolved dependency graph at the time of assessment. Build-size and estimated compressed-size measurements describe artefact characteristics; production network latency requires separate measurement.
