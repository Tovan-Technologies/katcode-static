# Data architecture | Contracts and publication consistency

## DAT-01 — Public catalogue domain contract

**Concern:** Public frontend data contracts and validation constraints.\
**Status:** Implemented TypeScript contracts; relational persistence design is outside this view.\
**Evidence:** `src/ts/models/catalogue.ts`, `project.ts`, `hackathon.ts`.

```mermaid
classDiagram
    class CatalogueItem {
        +string id
        +string title
        +string description
        +string category
        +string code
        +string mark
        +Shape shape
        +PublicationStatus status
        +boolean freeToStart
    }
    class Course {
        <<typeAlias>>
    }
    class Module {
        +string courseId
        +number number
        +string[] metadata
        +Topic[] topics
        +string outline
    }
    class Topic {
        +string id
        +string title
        +Shape shape
        +string[] lessons
    }
    class Catalogue {
        +Course[] courses
        +Module[] modules
    }
    class Project {
        +ProjectKind kind
        +boolean featured
        +string moduleTitle
        +string[] topics
        +string duration
        +string level
        +string input
        +string output
        +string repositorySlug
        +ProjectMilestone[] milestones
        +string accessNote
        +numberOrNull priceMinor
    }
    class ProjectMilestone {
        +string title
        +string description
    }
    class Hackathon {
        +string id
        +string title
        +string description
        +string status
        +boolean featured
    }
    Course ..> CatalogueItem : alias of
    CatalogueItem <|-- Module
    CatalogueItem <|-- Project
    Catalogue "1" *-- "0..*" Course
    Catalogue "1" *-- "0..*" Module
    Module "0..*" --> "1" Course : courseId
    Module "1" *-- "0..*" Topic
    Project "1" *-- "1..*" ProjectMilestone
```

`priceMinor` is `number | null` in TypeScript; diagram uses a readable alias. Shape values: start, process, decision, end. Publication statuses: available, development, coming-soon. Project kinds: module, guided. Hackathon statuses: upcoming, completed. The `schemaVersion: 1` JSON envelope contains `items`. Validators check unique IDs, course references, positive module numbers, milestone presence and permitted featured hackathon status. `Project.moduleTitle` and `Project.topics` are strings, not established database foreign keys. Relational entity relationships will be defined in the PostgreSQL logical and physical data models.

## DAT-02 — Consistent catalogue publication (candidate)

**Concern:** Catalogue release consistency and recovery independent of website deployment.\
**Status:** Proposed for Phase 2; requires ADR review before implementation.

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant DB as PostgreSQL source of truth
    participant Pub as Proposed publisher
    participant R2 as R2 public catalogue store
    participant Ptr as Active release pointer
    participant Client as Browser catalogue client
    Admin->>DB: Commit approved content edits
    Pub->>DB: Read a consistent published dataset
    DB-->>Pub: Public projection for one release
    Pub->>Pub: Validate schema, references and public field allowlist
    Pub->>R2: Upload complete immutable release objects
    Pub->>R2: Verify expected objects and metadata
    alt All objects verified
        Pub->>Ptr: Activate release using agreed concurrency control
        Client->>Ptr: Read active release
        Ptr-->>Client: Release identifier
        Client->>R2: Read course and module objects from same release
        R2-->>Client: Matching JSON snapshots
    else Upload or verification failed
        Pub-->>Admin: Report publication failure
        Note over Ptr,R2: Keep previous release active
    end
```

The existing client uses two configured URLs and parallel requests; it does not yet implement release pointers. A single combined snapshot is another candidate. Object naming, schema evolution, cache policy, conditional activation and publisher recovery are unresolved. The release-pointer mechanism remains subject to ADR-005 approval.
