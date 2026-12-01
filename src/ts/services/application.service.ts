import { HttpError, requestJson, resolveEndpoint } from "./http.service.js";

export const applicationOrigin = "https://app.katcode.co.za";

export function applicationEndpoint(path: string): URL {
    const url = resolveEndpoint(path, applicationOrigin);
    if (url.origin !== applicationOrigin) throw new Error("Invalid application origin");
    return url;
}

export type Session = { authenticated: false } | { authenticated: true; displayName?: string };

export async function loadSession(endpoint: string): Promise<Session> {
    try {
        const value = await requestJson(applicationEndpoint(endpoint), {
            credentials: "include",
            cache: "no-store"
        });
        if (!value || typeof value !== "object" || !("authenticated" in value)) {
            throw new Error("Invalid session response");
        }
        if (value.authenticated === false) return { authenticated: false };
        if (value.authenticated !== true) throw new Error("Invalid session response");
        if ("displayName" in value && typeof value.displayName === "string") {
            return { authenticated: true, displayName: value.displayName };
        }
        return { authenticated: true };
    } catch (error) {
        if (error instanceof HttpError && error.status === 401) return { authenticated: false };
        throw error;
    }
}

export function checkoutUrl(endpoint: string, productId: string): string {
    if (!productId.trim() || productId.length > 200) throw new Error("Invalid product ID");
    const url = applicationEndpoint(endpoint);
    url.search = "";
    url.searchParams.set("productId", productId);
    return url.href;
}

export function goToCheckout(endpoint: string, productId: string): void {
    window.location.assign(checkoutUrl(endpoint, productId));
}
