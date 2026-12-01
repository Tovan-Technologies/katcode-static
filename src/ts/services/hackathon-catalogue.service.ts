import type { Hackathon } from "../models/hackathon.js";
import { object, text, list, request, uniqueIds } from "./catalogue.service.js";

function hackathon(value: unknown): Hackathon {
    const entry = object(value);
    if (entry.status !== "upcoming" && entry.status !== "completed") {
        throw new Error("Invalid hackathon status");
    }
    if (typeof entry.featured !== "boolean" || (entry.featured && entry.status !== "upcoming")) {
        throw new Error("Invalid featured hackathon");
    }
    return {
        id: text(entry.id),
        title: text(entry.title),
        description: text(entry.description),
        status: entry.status,
        featured: entry.featured
    };
}

export async function loadNextHackathon(url: string): Promise<Hackathon | null> {
    const data = await request(url);
    if (data.schemaVersion !== 1) throw new Error("Unsupported hackathon catalogue schema");
    const events = list(data.items, hackathon);
    uniqueIds(events);
    const featured = events.filter((event) => event.featured);
    if (featured.length > 1) throw new Error("Multiple featured hackathons");
    return featured[0] ?? null;
}
