import { element, setText } from "../utilities/dom.js";
export { cloneTemplate, element, setText } from "../utilities/dom.js";
import type { CatalogueItem, PublicationStatus, Shape } from "../models/catalogue.js";

const shapes: Record<Shape, string> = {
    start: "/assets/images/shapes/start.png",
    process: "/assets/images/shapes/process.png",
    decision: "/assets/images/shapes/decision.png",
    end: "/assets/images/shapes/end.png"
};

const statusLabels: Record<PublicationStatus, string> = {
    available: "Available now",
    development: "In development",
    "coming-soon": "Coming soon"
};

export function statusLabel(status: PublicationStatus): string {
    return statusLabels[status];
}

export function renderCover(card: HTMLElement, entry: CatalogueItem): void {
    const cover = element<HTMLElement>(card, ".lp-cover, .pp-cover");
    const code = element<HTMLElement>(cover, ".lp-ccode, .pp-code");
    const badge = element<HTMLElement>(cover, ".pp-badge");
    cover.style.background = `var(--cv-${entry.shape})`;
    code.style.color = `var(--ink-${entry.shape})`;
    code.textContent = entry.code;
    badge.textContent = statusLabel(entry.status);
    badge.dataset.kind =
        entry.status === "available" ? "course" : entry.status === "development" ? "dev" : "soon";
    setText(cover, ".pp-mark", entry.mark);
    element<HTMLImageElement>(cover, "img").src = shapes[entry.shape];
}

export function shapeUrl(shape: Shape): string {
    return shapes[shape];
}
