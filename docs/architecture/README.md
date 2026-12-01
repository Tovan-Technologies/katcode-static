# KATCODE | Architecture description

| Field           | Value                                                         |
| --------------- | ------------------------------------------------------------- |
| System          | KATCODE programming education platform                        |
| Repository      | `katcode-ui`                                                  |
| Baseline        | Phase 1, 2026-12-01                                           |
| Scope           | Public website, interfaces and proposed platform integrations |
| Document status | Architecture baseline and target-state description            |
| Owner           | Unassigned                                                    |

## Method and notation

The architecture description adopts C4 structural abstraction levels, the arc42 documentation framework and the stakeholder-concern/viewpoint concepts of ISO/IEC/IEEE 42010:2022. UML-style class, sequence and state views describe data contracts and runtime scenarios; OWASP-informed data-flow views identify trust boundaries. Adoption is tailored to project scope; formal standards conformity is outside the current assessment.

Each architecture view identifies its scope, stakeholder concern, implementation status and supporting evidence. Solid flowchart connectors denote established relationships; dashed connectors denote proposed integrations. Sequence diagrams identified as target-state views describe proposed interactions throughout. Diagram colours encode documentation semantics independently of the product design system.

## View register

| View                   | Stakeholder concern                                                    | Status                                            | Location                                   |
| ---------------------- | ---------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------ |
| BASE                   | Existing engineering, sitemap, file trees, tooling and design diagrams | Phase 1 snapshot                                  | [Original diagrams](diagrams.md)           |
| CTX-01, CNT-01, CMP-01 | System boundaries, deployable units and browser components             | Mixed baseline / target, labelled                 | [Structural views](views/01-structural.md) |
| DEP-01, DEP-02         | Development, verification and target deployment boundaries             | Baseline / target                                 | [Deployment views](views/02-deployment.md) |
| DAT-01, DAT-02         | Public data contracts and consistency                                  | Baseline / proposed                               | [Data views](views/03-data.md)             |
| RUN-01, RUN-02, RUN-03 | Catalogue errors, sessions and notification requests                   | Client implemented, server integration unverified | [Runtime views](views/04-runtime.md)       |
| SEC-01                 | Trust boundaries, data flows and threat review                         | Mixed, labelled                                   | [Security view](views/05-security.md)      |
| OPS-01, OPS-02         | Rollback and operational failure response                              | Proposed                                          | [Operations views](views/06-operations.md) |
| QLT-01                 | Quality scenarios and evidence                                         | Baseline and proposed                             | [Quality view](views/07-quality.md)        |
| UX-01                  | Design-system provenance and theme validation                          | Baseline / proposed checks                        | [Design assurance](views/08-design.md)     |
| ADR-001–006            | Decision context, consequences and review triggers                     | Retrospective or proposed                         | [Decision records](decisions.md)           |

## Architecture constraints

- No generic route counts or manual inventories in build validation; discover from the actual build.
- Keep source, build staging and deployable files separate. Commit source and the lockfile, not generated outputs.
- Preserve the original visual identity and behaviour when refactoring. Shared components must have a single source of truth.
- Prefer native browser capabilities, typed source and minimal dependencies. Runtime validation is still necessary for external JSON.
- PostgreSQL is the intended authoritative store; R2 is a published representation. Public catalogue and private content must be separated.
- Cost, scalability and maintainability are constraints. Do not introduce infrastructure before a demonstrated need.

## Source of truth and maintenance

`package-lock.json` defines the resolved npm dependency graph; Eleventy output defines the published route inventory; source CSS defines design tokens; and service and model definitions establish the client-side API contracts. Architectural changes require corresponding updates to affected views and decision records in the same changeset. Proposed views require review before implementation.

## References

- [C4 model — diagrams and notation](https://c4model.com/diagrams)
- [arc42 template overview](https://arc42.org/overview/)
- [ISO/IEC/IEEE 42010:2022](https://www.iso.org/standard/74393.html)
- [OWASP threat modelling guidance](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
- [Markdown Architectural Decision Records](https://adr.github.io/madr/)
