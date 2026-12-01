import assert from "node:assert/strict";
import { test } from "node:test";
import {
    HttpError,
    requestJson,
    resolveEndpoint
} from "../../.build/public/js/services/http.service.js";
import { resolveAssetUrl } from "../../.build/public/js/services/cdn.service.js";
import { checkoutUrl, loadSession } from "../../.build/public/js/services/application.service.js";
import { registerNotification } from "../../.build/public/js/services/notification.service.js";
import { loadCatalogue } from "../../.build/public/js/services/catalogue.service.js";

const location = new URL("https://katcode.co.za/learn");
globalThis.window = { location };

function json(value, status = 200) {
    return new Response(JSON.stringify(value), {
        status,
        headers: { "Content-Type": "application/json" }
    });
}

test("endpoint resolution rejects unsafe and non-local cleartext URLs", () => {
    assert.equal(resolveEndpoint("/catalogue").href, "https://katcode.co.za/catalogue");
    assert.equal(
        resolveEndpoint("http://127.0.0.1:8080/x", "http://127.0.0.1:8080/").href,
        "http://127.0.0.1:8080/x"
    );
    for (const url of [
        "",
        "javascript:alert(1)",
        "http://example.org/a",
        "https://user:pass@example.org/a",
        "https://example.org/a#fragment"
    ]) {
        assert.throws(() => resolveEndpoint(url));
    }
});

test("public JSON requests omit credentials and reject redirects", async (t) => {
    t.mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(url.href, "https://catalogue.example.org/courses.json");
        assert.equal(options.credentials, "omit");
        assert.equal(options.redirect, "error");
        assert.equal(options.method, "GET");
        return json({ items: [] });
    });
    assert.deepEqual(await requestJson(new URL("https://catalogue.example.org/courses.json")), {
        items: []
    });
});

test("request errors are not silently treated as successful responses", async (t) => {
    t.mock.method(globalThis, "fetch", async () => json({}, 503));
    await assert.rejects(
        requestJson(resolveEndpoint("/catalogue")),
        (error) => error instanceof HttpError && error.status === 503
    );
});

test("HTTP timeout aborts a stalled request", async (t) => {
    t.mock.method(
        globalThis,
        "fetch",
        async (_, options) =>
            new Promise((_, reject) => {
                options.signal.addEventListener("abort", () => reject(options.signal.reason), {
                    once: true
                });
            })
    );
    await assert.rejects(requestJson(resolveEndpoint("/catalogue"), { timeoutMs: 10 }), {
        name: "AbortError"
    });
});

test("CDN object keys stay inside the configured base", () => {
    const base = "https://cdn.example.org/public/";
    assert.equal(
        resolveAssetUrl(base, "projects/example image.png"),
        "https://cdn.example.org/public/projects/example%20image.png"
    );
    assert.equal(
        resolveAssetUrl(base, "%2e%2e/file.png"),
        "https://cdn.example.org/public/%252e%252e/file.png"
    );
    for (const key of ["../private", "a/../b", "/x", "https://other.example/x", "a\\b"]) {
        assert.throws(() => resolveAssetUrl(base, key));
    }
});

test("session checks send credentials to the application only and are not cached", async (t) => {
    t.mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(url.origin, "https://app.katcode.co.za");
        assert.equal(options.credentials, "include");
        assert.equal(options.cache, "no-store");
        return json({ authenticated: true, displayName: "Test user", secret: "ignored" });
    });
    assert.deepEqual(await loadSession("/test-session"), {
        authenticated: true,
        displayName: "Test user"
    });
    await assert.rejects(loadSession("https://other.example/session"));
});

test("401 means signed out but a server failure does not", async (t) => {
    let status = 401;
    t.mock.method(globalThis, "fetch", async () => json({}, status));
    assert.deepEqual(await loadSession("/test-session"), { authenticated: false });
    status = 503;
    await assert.rejects(loadSession("/test-session"), HttpError);
});

test("checkout sends only the selected product identifier to the application", () => {
    const url = new URL(checkoutUrl("/test-checkout?price=0", "module / 1"));
    assert.equal(url.origin, "https://app.katcode.co.za");
    assert.deepEqual([...url.searchParams], [["productId", "module / 1"]]);
    assert.throws(() => checkoutUrl("//other.example/path", "module-1"));
    assert.throws(() => checkoutUrl("/test-checkout", ""));
});

test("notification registration requires verification and explicit server success", async (t) => {
    let registered = false;
    let calls = 0;
    t.mock.method(globalThis, "fetch", async (_, options) => {
        calls++;
        assert.equal(options.credentials, "omit");
        assert.equal(options.method, "POST");
        assert.equal(JSON.parse(options.body).email, "test@example.org");
        return json({ registered });
    });
    const input = {
        email: " test@example.org ",
        preferences: ["courses"],
        turnstileToken: "test-token"
    };
    await assert.rejects(
        registerNotification("/test-notifications", { ...input, turnstileToken: "" })
    );
    assert.equal(calls, 0);
    await assert.rejects(registerNotification("/test-notifications", input));
    registered = true;
    await registerNotification("/test-notifications", input);
    assert.equal(calls, 2);
});

test("existing catalogue service preserves validation and credential-free retrieval", async (t) => {
    const course = {
        id: "test-course",
        title: "Test course",
        description: "Test description",
        category: "Test",
        code: "T",
        mark: "T",
        shape: "start",
        status: "available",
        freeToStart: true
    };
    let valid = true;
    t.mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(options.credentials, "omit");
        const items = url.pathname.endsWith("courses")
            ? [course]
            : [
                  {
                      ...course,
                      id: "test-module",
                      courseId: valid ? course.id : "missing-course",
                      number: 1,
                      metadata: [],
                      topics: [],
                      outline: "Test outline"
                  }
              ];
        return json({ schemaVersion: 1, items });
    });
    assert.equal((await loadCatalogue("/courses", "/modules")).modules[0].courseId, course.id);
    valid = false;
    await assert.rejects(loadCatalogue("/courses", "/modules"), /unpublished course/);
});
