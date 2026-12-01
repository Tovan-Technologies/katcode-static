# Architecture decision records

This register records architectural decisions and their consequences. Retrospective records describe the Phase 1 baseline. Proposed decisions require approval before implementation. Accountable owners and approval dates remain unassigned where not recorded.

| ID      | Decision                                                  | Status                      |
| ------- | --------------------------------------------------------- | --------------------------- |
| ADR-001 | Static-first frontend and native browser runtime          | Implemented                 |
| ADR-002 | Independent, output-agnostic reference validation         | Implemented                 |
| ADR-003 | Reproducible dependency resolution and scoped remediation | Implemented                 |
| ADR-004 | Validate external catalogue data at runtime               | Implemented client contract |
| ADR-005 | Independent catalogue publication with consistency        | Proposed mechanism          |
| ADR-006 | Preserve design identity with shared foundations          | Implemented direction       |

## ADR-001 — Static-first frontend and native browser runtime

**Context:** Public marketing and catalogue pages need a lightweight, maintainable frontend and distinct designer-authored markup.\
**Decision:** Eleventy generates HTML; TypeScript is type-checked and emitted by Babel; native browser modules run the UI; Tailwind and custom CSS coexist. DCLogic and React runtime were removed.\
**Alternative approaches:** Keep a client framework, use server-rendered public pages, or use native static output.\
**Consequences:** Lower runtime-framework dependency; manual DOM behaviour and integration tests are still necessary.\
**Evidence:** Build scripts, `src/ts/`, `src/rendering/`. See DEP-01 and QLT-01C.\
**Review trigger:** Public features require runtime capabilities that static delivery and native modules cannot reasonably support.

## ADR-002 — Independent, output-agnostic reference validation

**Context:** Fixed route inventories and physical output directory assumptions hinder extensibility. Minified output must remain comparable to a separately rendered reference.\
**Decision:** Render an isolated Eleventy reference output, discover generated and passthrough HTML, compare using shared optimisation rules and derive page identity from logical metadata.\
**Consequences:** Additional reference build cost; deterministic rendering and safe output-directory handling are required.\
**Evidence:** `scripts/validation/discover-public-pages.cjs`, `check-native-output.cjs`, `src/rendering/public-head-transform.cjs`; Phase 1 reference-build and checksum isolation checks passed.\
**Review trigger:** Significant reference-build cost or introduction of nondeterministic build hooks.

## ADR-003 — Reproducible dependency resolution and scoped remediation

**Context:** Forced npm audit remediation downgraded Wrangler and introduced further vulnerabilities.\
**Decision:** Retain Wrangler 4.169.1 and constrain Miniflare's `ws` dependency to the patched 8.23.1; use the committed lockfile and clean-install verification. Avoid forced major downgrades without deliberate review.\
**Consequences:** Override needs upstream tracking and runtime compatibility checks. Installation-script permissions remain unresolved.\
**Evidence:** `package.json`, `package-lock.json`, zero vulnerabilities reported after clean install on 2026-12-01.\
**Review trigger:** Upstream Miniflare adopts a compatible patched version, or audit/runtime tests reveal an issue.

## ADR-004 — Runtime validation for external public catalogue data

**Context:** TypeScript types do not validate external JSON at runtime.\
**Decision:** Use shared HTTP policies and catalogue validators; enforce version-1 envelopes, expected record fields, unique identifiers and supported relationships.\
**Consequences:** Invalid data fails closed at the client; error and retry handling is needed. Client validation cannot enforce confidentiality or server-side access control.\
**Evidence:** `src/ts/services/`, `src/ts/models/`, shared service tests. See DAT-01 and SEC-01.\
**Review trigger:** New schema version, additional catalogue consumers, or significant validation complexity.

## ADR-005 — Independent catalogue publication with consistency

**Status:** Proposed publication mechanism; storage responsibilities established.\
**Context:** PostgreSQL should remain authoritative while the public frontend consumes R2 catalogue representations without redeploying. The current course and module service loads separate objects in parallel.\
**Options to evaluate:** A combined JSON snapshot, or release-scoped objects plus an active release pointer (DAT-02). Compare direct public delivery and a controlled edge endpoint independently.\
**Decision:** Pending Phase 2 review of object keys, publication contracts and cache policy.\
**Consequences:** Must prevent mixed releases, exclude private fields, define recovery and verify freshness. Separate snapshots may require changes to the existing service contract.\
**Acceptance:** Publication and rollback integration tests; no website deployment required for ordinary content edits.

## ADR-006 — Shared design foundations, source-authoritative identity

**Context:** Generic design substitution and repeated component styling would undermine KATCODE identity.\
**Decision:** Preserve designer-authored layouts and actual typography, use shared header/footer/cards and theme styles, derive landing shape palette from source CSS, keep legal reading surfaces light.\
**Consequences:** Shared changes require visual and behaviour regression checks; exact palette documentation must follow CSS.\
**Evidence:** `src/_includes/fragments/`, `src/css/`, `src/rendering/`, shared browser and legal tests. See UX-01.\
**Review trigger:** Approved brand change, new shared component or theme model change.

## ADR template for future decisions

```text
# ADR-NNN — Decision title
Status: Proposed | Accepted | Superseded | Rejected
Date:
Owner / reviewers:
Context and drivers:
Options and trade-offs:
Decision:
Consequences and risks:
Verification / acceptance evidence:
Related views and decisions:
Review trigger:
```
