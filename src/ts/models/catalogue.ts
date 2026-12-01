export type Shape = "start" | "process" | "decision" | "end";

export type PublicationStatus = "available" | "development" | "coming-soon";

export interface CatalogueItem {
    id: string;
    title: string;
    description: string;
    category: string;
    code: string;
    mark: string;
    shape: Shape;
    status: PublicationStatus;
    freeToStart: boolean;
}

export type Course = CatalogueItem;

export interface Topic {
    id: string;
    title: string;
    shape: Shape;
    lessons: string[];
}

export interface Module extends CatalogueItem {
    courseId: string;
    number: number;
    metadata: string[];
    topics: Topic[];
    outline: string;
}

export interface Catalogue {
    courses: Course[];
    modules: Module[];
}
