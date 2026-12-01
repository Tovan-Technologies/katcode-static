import type { CatalogueItem } from "./catalogue.js";

export type ProjectKind = "module" | "guided";

export interface ProjectMilestone {
    title: string;
    description: string;
}

export interface Project extends CatalogueItem {
    kind: ProjectKind;
    featured: boolean;
    moduleTitle: string;
    topics: string[];
    duration: string;
    level: string;
    input: string;
    output: string;
    repositorySlug: string;
    milestones: ProjectMilestone[];
    accessNote: string;
    priceMinor: number | null;
}
