# Runtime architecture | Behavioural contracts

## RUN-01 — Public catalogue UI lifecycle

**Status:** Existing loading and error behaviour abstracted from page controllers; exact DOM presentation is page-specific.\
**Evidence:** `src/ts/pages/landing-catalogue.ts`, `learn.ts`, `projects.ts`, `hackathons.ts`.

```mermaid
stateDiagram-v2
    [*] --> Initialise
    Initialise --> Unconfigured: Required URL missing
    Initialise --> Loading: Required URLs configured
    Loading --> Ready: Valid data and content to display
    Loading --> Empty: Valid response but no displayable records
    Loading --> Error: HTTP, network, timeout or validation error
    Error --> Loading: User requests retry where offered
    Ready --> Ready: Local filter or selection where supported
    note right of Empty
        Empty data is not a transport failure.
        Presentation depends on the page.
    end note
```

RUN-01 defines common behavioural states. Page-specific DOM transitions are governed by individual controllers and browser regression tests.

## RUN-02 — Application session and checkout boundary

**Status:** Browser service implemented; real application endpoint integration unverified.\
**Evidence:** `src/ts/services/application.service.ts`, `http.service.ts`.

```mermaid
sequenceDiagram
    autonumber
    actor Visitor
    participant UI as Public browser UI
    participant AppSvc as Application service
    participant HTTP as Shared HTTP service
    participant App as app.katcode.co.za - integration pending
    UI->>AppSvc: loadSession(configured endpoint)
    AppSvc->>AppSvc: Require exact application origin
    AppSvc->>HTTP: GET with credentials, no-store
    HTTP->>App: HTTPS session request, redirect rejected
    alt Valid authenticated response
        App-->>HTTP: authenticated true and optional displayName
        HTTP-->>AppSvc: Parsed JSON
        AppSvc-->>UI: Validated session projection
    else HTTP 401 or valid signed-out response
        App-->>HTTP: 401 or authenticated false
        AppSvc-->>UI: Signed out
    else Server or contract failure
        AppSvc-->>UI: Error, not falsely signed out
    end
    Visitor->>UI: Select product
    UI->>AppSvc: checkoutUrl(endpoint, productId)
    AppSvc->>AppSvc: Validate origin and ID, replace query
    AppSvc-->>UI: URL containing productId only
    UI->>App: Navigate to application checkout
    Note over App: Authorisation and pricing must be server-side
```

Checkout routes, CORS configuration, cookie policy and authentication workflow remain server-side integration requirements with corresponding acceptance tests.

## RUN-03 — Notification submission boundary

**Status:** Client request contract implemented; verification and storage on the server not confirmed.\
**Evidence:** `src/ts/services/notification.service.ts`, shared service tests.

```mermaid
sequenceDiagram
    autonumber
    actor Visitor
    participant Client as Notification service
    participant HTTP as HTTP service
    participant API as Same-origin or application endpoint - pending
    participant Verify as Server-side verification - required
    Visitor->>Client: Email, preferences, Turnstile token
    Client->>Client: Validate endpoint, email and token presence
    alt Client input invalid
        Client-->>Visitor: Reject without network request
    else Client input valid
        Client->>HTTP: POST JSON, omit credentials, no-store
        HTTP->>API: HTTPS request
        API->>Verify: Proposed token and input verification
        alt Confirmed registration
            API-->>HTTP: registered true
            HTTP-->>Client: Confirmed JSON
            Client-->>Visitor: Success
        else Rejected, unavailable or not confirmed
            Client-->>Visitor: Error
        end
    end
```

Token presence is not proof of challenge success. Server verification, rate limiting, privacy retention and duplicate handling remain implementation requirements.
