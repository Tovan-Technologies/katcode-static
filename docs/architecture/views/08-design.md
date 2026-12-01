# Design assurance | Brand source and validation

## UX-01 — Design token provenance and review

**Concern:** Brand integrity and consistency of reusable styling foundations.\
**Status:** Design foundations implemented; definitive colour and typography register pending source verification.

```mermaid
flowchart TD
    Identity["KATCODE brand<br/>Logic Precedes Code"] --> Landing["Landing page - visual authority"]
    Landing --> Foundations["Shared design foundations"]
    Foundations --> Fonts["fonts.css and assets/fonts/<br/>Font families, weights and licences"]
    Foundations --> Theme["public-theme.css<br/>Theme-dependent values"]
    Foundations --> Shapes["catalogue-base.css<br/>Cover and ink tokens for algorithm shapes"]
    Foundations --> Utility["tailwind-theme.css<br/>Utility styling definitions"]
    Shapes --> Generated["landing-palette.css<br/>Derived at build time"]
    Foundations --> Components["Shared header, footer and cards"]
    Theme --> Components
    Fonts --> Components
    Generated --> Components
    Components --> Review["Design regression review"]
    Review --> Existing["Existing checks: shared structure, theme, legal isolation"]
    Review -.-> Proposed["Proposed checks: exact tokens, contrast, focus, reduced motion"]
```

Design rules: cinematic landing, algorithm-inspired geometry, intentional typography and motion, same logic across programming languages, and no arrow symbols in website link/button labels. Legal reading content remains light while shared chrome follows the system theme. The specified legal hero glow values are `#12112A` (light theme) and `#ECECF6` (dark theme). These values represent legal-hero accents, rather than the complete brand palette.

### Design token register requirements

The definitive register shall identify the token or font family, source declaration, applicable theme, resolved value, semantic role and component usage. Colour declarations and typography definitions require source verification before inclusion. The source paths identified in UX-01 establish the provenance of the register. Accessibility verification shall cover contrast, keyboard focus and motion preferences; proposed checks remain subject to acceptance criteria.
