import type { Project } from "../models/project.js";
import { object, text, list, item, uniqueIds, request } from "./catalogue.service.js";

function project(value: unknown): Project {
    const record = object(value);
    const kind = record.kind;
    const featured = record.featured;
    const priceMinor = record.priceMinor;
    if (kind !== "module" && kind !== "guided") throw new Error("Invalid project kind");
    if (typeof featured !== "boolean") throw new Error("Invalid featured flag");
    if (
        priceMinor !== null &&
        (typeof priceMinor !== "number" || !Number.isSafeInteger(priceMinor) || priceMinor < 0)
    ) {
        throw new Error("Invalid project price");
    }
    const repositorySlug = text(record.repositorySlug);
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(repositorySlug))
        throw new Error("Invalid repository slug");
    const milestones = list(record.milestones, (value) => {
        const milestone = object(value);
        return { title: text(milestone.title), description: text(milestone.description) };
    });
    if (!milestones.length) throw new Error("Project must have milestones");
    return {
        ...item(record),
        kind,
        featured,
        priceMinor,
        repositorySlug,
        milestones,
        moduleTitle: kind === "module" ? text(record.moduleTitle) : "",
        topics: list(record.topics, text),
        duration: text(record.duration),
        level: text(record.level),
        input: text(record.input),
        output: text(record.output),
        accessNote: text(record.accessNote)
    };
}

export async function loadProjects(url: string): Promise<Project[]> {
    if (!url) throw new Error("Project catalogue endpoint not configured");
    const data = await request(url);
    if (data.schemaVersion !== 1) throw new Error("Unsupported project catalogue schema");
    const projects = list(data.items, project);
    uniqueIds(projects);
    return projects;
}
