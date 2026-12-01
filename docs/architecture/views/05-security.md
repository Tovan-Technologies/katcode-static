# Security architecture | Data flow and trust boundaries

## SEC-01 — Public delivery and privileged content publishing

**Concern:** Sensitive data flows and trust-boundary transitions.\
**Status:** Initial threat model; client policies implemented, deployment controls proposed.\
**Scope:** Public catalogue, session, notification, checkout and publisher interfaces. Full-system security assessment is outside the scope of this view.

```mermaid
flowchart TB
    subgraph U["TB-01: untrusted visitor device"]
        Person["Visitor"]
        Browser["Public browser application"]
        Person -->|Input and navigation| Browser
    end
    subgraph E["TB-02: public edge and content delivery - target"]
        Site["Static website delivery"]
        R2[("Public catalogue objects")]
        FN["Controlled notification endpoint"]
    end
    subgraph P["TB-03: privileged application services - target"]
        App["Application API and checkout"]
        Publisher["Authorised catalogue publisher"]
        Admin["Authenticated administrator"]
        Admin -.->|Approved edits| Publisher
    end
    subgraph D["TB-04: restricted data - target"]
        DB[("PostgreSQL<br/>Private authoritative records")]
        Private[("Private learning content<br/>Storage design undecided")]
    end
    Site -.->|HTML and public assets| Browser
    Browser -.->|Public GET, no credentials| R2
    Browser -.->|Email, preferences, challenge token| FN
    Browser -.->|Session credentials or product ID| App
    App -.->|Authorised data access| DB
    App -.->|Authorised access only| Private
    Publisher -.->|Read approved records| DB
    Publisher -.->|Allowlisted public fields only| R2
```

| Threat / risk                                   | Boundary          | Existing client control                                                         | Required or proposed server control                                             | Evidence / follow-up                                                        |
| ----------------------------------------------- | ----------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| SEC-R01: Untrusted URLs and redirects           | TB-01/02/03       | HTTPS/local-only URL policy; credentials omitted by default; redirects rejected | Explicit allowed origins and server-side route policy                           | Shared service tests; deployment CORS review                                |
| SEC-R02: Private data in public catalogue       | TB-03/04 to TB-02 | Browser selects known fields after retrieval; not a confidentiality control     | Publisher allowlist, separate private storage, scoped write access              | Negative publication test pending                                           |
| SEC-R03: Client-side price or product tampering | TB-01/03          | Checkout sends product ID only                                                  | Server resolves price and access rights independently                           | Checkout URL test; server tests pending                                     |
| SEC-R04: Automated notification abuse           | TB-01/02          | Email validation and token presence                                             | Verify Turnstile server-side, rate limits, input limits and retention           | Client test only; integration pending                                       |
| SEC-R05: Malformed or oversized catalogue       | TB-02/01          | Runtime schema, list/text limits and references                                 | Bound response sizes; publication validation; resource controls                 | Validation tests; response-size limit not implemented in shown HTTP service |
| SEC-R06: Credential disclosure or session abuse | TB-01/03          | Fixed application origin; no-store session reads                                | Secure cookie attributes, CSRF/CORS policy, authorisation and no secret logging | Client test; server controls pending                                        |

The threat register identifies design-stage risks and control requirements. Exploitability assessment and verification of WAF, rate limiting and bucket access configuration remain open.
