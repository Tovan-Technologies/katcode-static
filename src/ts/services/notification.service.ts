import { applicationOrigin } from "./application.service.js";
import { requestJson, resolveEndpoint } from "./http.service.js";

export interface NotificationRequest {
    email: string;
    preferences: string[];
    turnstileToken: string;
}

export async function registerNotification(
    endpoint: string,
    request: NotificationRequest
): Promise<void> {
    const url = resolveEndpoint(endpoint);
    if (url.origin !== window.location.origin && url.origin !== applicationOrigin) {
        throw new Error("Invalid notification endpoint");
    }
    const email = request.email.trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Enter a valid email address");
    }
    if (!request.turnstileToken.trim()) throw new Error("Verification required");
    const response = await requestJson(url, {
        method: "POST",
        body: { email, preferences: request.preferences, turnstileToken: request.turnstileToken },
        cache: "no-store"
    });
    if (
        !response ||
        typeof response !== "object" ||
        !("registered" in response) ||
        response.registered !== true
    ) {
        throw new Error("Registration was not confirmed");
    }
}
