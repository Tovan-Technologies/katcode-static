import { resolveEndpoint } from "./http.service.js";

export function resolveAssetUrl(baseUrl: string, objectKey: string): string {
    const base = resolveEndpoint(baseUrl);
    if (base.search) throw new Error("CDN base must not contain a query");
    const segments = objectKey.split("/");
    if (
        segments.some(
            (segment) =>
                !segment ||
                segment === "." ||
                segment === ".." ||
                /[\\\u0000-\u001f\u007f]/.test(segment)
        )
    ) {
        throw new Error("Invalid CDN object key");
    }
    base.pathname = `${base.pathname.replace(/\/$/, "")}/${segments.map(encodeURIComponent).join("/")}`;
    return base.href;
}
