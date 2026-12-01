export class HttpError extends Error {
    constructor(public readonly status: number) {
        super(`Request failed (${status})`);
        this.name = "HttpError";
    }
}

export function resolveEndpoint(value: string, base = window.location.href): URL {
    if (!value.trim()) throw new Error("Endpoint is not configured");
    const url = new URL(value, base);
    const current = new URL(base);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
        url.username ||
        url.password ||
        url.hash ||
        (url.protocol !== "https:" &&
            !(url.protocol === "http:" && local && url.origin === current.origin))
    )
        throw new Error("Invalid endpoint URL");
    return url;
}

interface JsonOptions {
    method?: "GET" | "POST";
    body?: unknown;
    credentials?: "omit" | "include";
    timeoutMs?: number;
    cache?: RequestCache;
}

export async function requestJson(url: URL, options: JsonOptions = {}): Promise<unknown> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 10000);
    try {
        const headers = new Headers({ Accept: "application/json" });
        const method = options.method ?? "GET";
        if (options.body !== undefined && method !== "POST") throw new Error("Body requires POST");
        if (options.body !== undefined) headers.set("Content-Type", "application/json");
        const response = await fetch(url, {
            method,
            headers,
            body: options.body === undefined ? undefined : JSON.stringify(options.body),
            credentials: options.credentials ?? "omit",
            cache: options.cache ?? "default",
            redirect: "error",
            signal: controller.signal
        });
        if (!response.ok) throw new HttpError(response.status);
        return (await response.json()) as unknown;
    } finally {
        clearTimeout(timeout);
    }
}
