import { requestJson, resolveEndpoint } from "./http.service.js";
import type {
    Catalogue,
    CatalogueItem,
    Course,
    Module,
    PublicationStatus,
    Shape,
    Topic
} from "../models/catalogue.js";

export function object(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("Invalid catalogue object");
    }
    return value as Record<string, unknown>;
}

export function text(value: unknown): string {
    if (typeof value !== "string" || !value.trim() || value.length > 4000) {
        throw new Error("Invalid catalogue text");
    }
    return value;
}

export function list<T>(value: unknown, parse: (item: unknown) => T): T[] {
    if (!Array.isArray(value) || value.length > 2000) {
        throw new Error("Invalid catalogue list");
    }
    return value.map(parse);
}

function shape(value: unknown): Shape {
    if (value === "start" || value === "process" || value === "decision" || value === "end") {
        return value;
    }
    throw new Error("Invalid catalogue shape");
}

function status(value: unknown): PublicationStatus {
    if (value === "available" || value === "development" || value === "coming-soon") {
        return value;
    }
    throw new Error("Invalid publication status");
}

export function item(value: Record<string, unknown>): CatalogueItem {
    if (typeof value.freeToStart !== "boolean") {
        throw new Error("Invalid free-to-start flag");
    }
    return {
        id: text(value.id),
        title: text(value.title),
        description: text(value.description),
        category: text(value.category),
        code: text(value.code),
        mark: text(value.mark),
        shape: shape(value.shape),
        status: status(value.status),
        freeToStart: value.freeToStart
    };
}

function topic(value: unknown): Topic {
    const record = object(value);
    return {
        id: text(record.id),
        title: text(record.title),
        shape: shape(record.shape),
        lessons: list(record.lessons, text)
    };
}

function module(value: unknown): Module {
    const record = object(value);
    const number = record.number;
    if (typeof number !== "number" || !Number.isSafeInteger(number) || number < 1) {
        throw new Error("Invalid module number");
    }
    return {
        ...item(record),
        courseId: text(record.courseId),
        number,
        metadata: list(record.metadata, text),
        topics: list(record.topics, topic),
        outline: text(record.outline)
    };
}

export function uniqueIds(items: { id: string }[]): void {
    if (new Set(items.map((entry) => entry.id)).size !== items.length) {
        throw new Error("Duplicate catalogue IDs");
    }
}

export async function request(url: string): Promise<Record<string, unknown>> {
    return object(await requestJson(resolveEndpoint(url)));
}

export async function loadCatalogue(coursesUrl: string, modulesUrl: string): Promise<Catalogue> {
    if (!coursesUrl || !modulesUrl) {
        throw new Error("Catalogue endpoints are not configured");
    }
    const [courseData, moduleData] = await Promise.all([request(coursesUrl), request(modulesUrl)]);
    if (courseData.schemaVersion !== 1 || moduleData.schemaVersion !== 1) {
        throw new Error("Unsupported catalogue schema");
    }
    const courses: Course[] = list(courseData.items, (value) => item(object(value)));
    const modules = list(moduleData.items, module);
    uniqueIds(courses);
    uniqueIds(modules);
    const courseIds = new Set(courses.map((course) => course.id));
    for (const entry of modules) {
        if (!courseIds.has(entry.courseId)) {
            throw new Error("Module references an unpublished course");
        }
        uniqueIds(entry.topics);
    }
    return { courses, modules };
}
