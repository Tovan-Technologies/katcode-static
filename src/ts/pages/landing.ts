import { loadNextHackathon } from "../services/hackathon-catalogue.service.js";
import { createState, phases, steps } from "./landing-state.js";
import type { LandingState, Phase, Step } from "./landing-state.js";
import { renderLanding } from "./landing-render.js";
import { setupCatalogue } from "./landing-catalogue.js";
import { element } from "../utilities/dom.js";

const root = element<HTMLElement>(document, "#kc-landing");
const state = createState();
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const last = "compete" as const;
const scene = element<HTMLElement>(root, "#kc-scene");
const catalog = element<HTMLElement>(root, "#kc-catalog");
let lastStep = 0;
let fastTimer: ReturnType<typeof setTimeout> | undefined;
let lastKind: Step | null = null;
let pauseUntil = 0;
let swipeOut: ReturnType<typeof setTimeout> | undefined;
let swipeIn: ReturnType<typeof setTimeout> | undefined;
let cycle: ReturnType<typeof setInterval> | undefined;
let startCycle: ReturnType<typeof setTimeout> | undefined;
let glideFrame = 0;
let glideUntil = 0;
let lastWheel = 0;
let absorbing = false;
let accumulated = 0;
let previousDirection = 0;
let fromBelow = false;
let touchY: number | null = null;
let touchUsed = false;
let touchDecided = false;
let touchMode: "beats" | "edge" | "native" = "native";
let pointerFrame = 0;
const video = element<HTMLVideoElement>(root, "#kc-hvid");

function update(patch: Partial<LandingState> = {}): void {
    Object.assign(state, patch);
    root.dataset.phase = state.phase;
    renderLanding(state);
    const statement = root.querySelector<HTMLElement>("[data-statement]");
    if (statement) statement.inert = state.phase !== "statement";
}

function markFast(): boolean {
    const now = Date.now();
    const fast = now - lastStep < 700;
    lastStep = now;
    clearTimeout(fastTimer);
    fastTimer = setTimeout(() => update({ fast: false }), 800);
    return fast;
}

function jump(phase: Phase): void {
    window.scrollTo(0, 0);
    update({ phase, fast: markFast() });
}

function step(direction: number): void {
    const current = phases.indexOf(state.phase);
    const next = phases[Math.max(0, Math.min(phases.length - 1, current + direction))];
    if (next && next !== state.phase) update({ phase: next, fast: markFast() });
}

function atTop(): boolean {
    return window.scrollY <= 2;
}
function coursesTop(): number {
    return Math.round(catalog.getBoundingClientRect().top + window.scrollY);
}
function glide(target: number): void {
    const from = window.scrollY;
    const distance = target - from;
    absorbing = true;
    const duration = motion.matches ? 0 : Math.min(950, 600 + Math.abs(distance) * 0.25);
    glideUntil = Date.now() + duration + (motion.matches ? 0 : 250);
    cancelAnimationFrame(glideFrame);
    if (!duration || Math.abs(distance) < 2) {
        window.scrollTo(0, target);
        return;
    }
    const start = performance.now();
    function tick(now: number): void {
        const p = Math.min(1, (now - start) / duration);
        const eased = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
        window.scrollTo(0, Math.round(from + distance * eased));
        if (p < 1) glideFrame = requestAnimationFrame(tick);
    }
    glideFrame = requestAnimationFrame(tick);
}

function menuOpen(): boolean {
    return Boolean(document.querySelector("[data-kc-public-shell].kc-menu-open"));
}

window.addEventListener(
    "wheel",
    (event) => {
        if (menuOpen() || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        const now = Date.now();
        if (absorbing) {
            if (now < glideUntil || now - lastWheel < 200) {
                if (event.cancelable) event.preventDefault();
                lastWheel = now;
                return;
            }
            absorbing = false;
        }
        const dy = event.deltaY * (event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? 800 : 1);
        if (Math.abs(dy) < 1) return;
        const direction = dy > 0 ? 1 : -1;
        const fresh = now - lastWheel > 200 || direction !== previousDirection;
        lastWheel = now;
        if (fresh) {
            accumulated = 0;
            previousDirection = direction;
            fromBelow = !atTop();
        }
        if (!atTop() || fromBelow) {
            if (!atTop() && direction < 0 && fresh && window.scrollY <= coursesTop() + 4) {
                if (event.cancelable) event.preventDefault();
                glide(0);
            }
            return;
        }
        if (event.cancelable) event.preventDefault();
        if (direction > 0 && state.phase === last) {
            if (fresh || now - lastStep >= 650) glide(coursesTop());
            return;
        }
        accumulated += Math.abs(dy);
        const since = now - lastStep;
        if ((fresh && since >= 200) || (accumulated >= 420 && since >= 280)) {
            accumulated = 0;
            step(direction);
        }
    },
    { passive: false }
);

window.addEventListener(
    "touchstart",
    (event) => {
        if (menuOpen() || event.touches.length !== 1) {
            touchMode = "native";
            return;
        }
        touchY = event.touches[0]?.clientY ?? null;
        touchUsed = false;
        touchDecided = false;
        touchMode = atTop() ? "beats" : window.scrollY <= coursesTop() + 4 ? "edge" : "native";
    },
    { passive: true }
);
window.addEventListener(
    "touchmove",
    (event) => {
        if (menuOpen() || event.touches.length !== 1 || touchMode === "native" || touchY === null)
            return;
        if (Date.now() < glideUntil) {
            if (event.cancelable) event.preventDefault();
            return;
        }
        const touch = event.touches[0];
        if (!touch) return;
        const dy = touchY - touch.clientY;
        if (!touchDecided) {
            if (Math.abs(dy) < 3) return;
            touchDecided = true;
            if (touchMode === "edge") {
                if (dy < 0) {
                    if (event.cancelable) event.preventDefault();
                    touchUsed = true;
                    glide(0);
                } else touchMode = "native";
                return;
            }
            if (dy > 0 && state.phase === last) {
                if (event.cancelable) event.preventDefault();
                touchUsed = true;
                glide(coursesTop());
                return;
            }
        }
        if (event.cancelable) event.preventDefault();
        if (touchMode === "edge" || touchUsed) return;
        if (Math.abs(dy) > 28 && Date.now() - lastStep >= 300) {
            touchUsed = true;
            step(dy > 0 ? 1 : -1);
        }
    },
    { passive: false }
);
window.addEventListener(
    "touchend",
    () => {
        touchY = null;
    },
    { passive: true }
);
window.addEventListener(
    "touchcancel",
    () => {
        touchY = null;
    },
    { passive: true }
);

window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || menuOpen() || event.altKey || event.ctrlKey || event.metaKey)
        return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("input, textarea, select, [contenteditable='true'], #kc-crow")) return;
    const key = event.key;
    const down =
        key === "ArrowDown" || key === "PageDown" || (key === " " && !target?.closest("button, a"));
    const up = key === "ArrowUp" || key === "PageUp";
    if (Date.now() < glideUntil) {
        if (down || up) event.preventDefault();
        return;
    }
    if (!atTop()) {
        if (up && window.scrollY <= coursesTop() + 4) {
            event.preventDefault();
            glide(0);
        }
        return;
    }
    if (down && state.phase === last) {
        event.preventDefault();
        glide(coursesTop());
        return;
    }
    if (down || up) {
        event.preventDefault();
        if (Date.now() - lastStep >= 240) step(down ? 1 : -1);
    } else if (key === "Home") {
        event.preventDefault();
        jump("hero");
    }
});

function goStep(index: number): void {
    const to = steps[index];
    if (!to) return;
    const from = steps[state.step] ?? lastKind;
    const shot = !motion.matches && from !== null && from !== to;
    lastKind = to;
    update({ step: index, ...(shot ? { from, to, shotN: state.shotN + 1 } : {}) });
}

function swipeTo(index: number): void {
    clearTimeout(swipeOut);
    clearTimeout(swipeIn);
    if (motion.matches) {
        update({ lang: index, wheel: state.wheel + 1 });
        return;
    }
    update({
        wheel: state.wheel + 1,
        x: "-108%",
        ry: "24deg",
        opacity: 0.35,
        transition: "transform 0.45s cubic-bezier(0.6,0,0.35,1), opacity 0.45s"
    });
    swipeOut = setTimeout(() => {
        update({ lang: index, x: "108%", ry: "-24deg", opacity: 0.35, transition: "none" });
        swipeIn = setTimeout(
            () =>
                update({
                    x: "0%",
                    ry: "0deg",
                    opacity: 1,
                    transition: "transform 0.6s cubic-bezier(0.2,0.8,0.2,1), opacity 0.45s"
                }),
            40
        );
    }, 460);
}
function tick(): void {
    if (state.phase !== "hero" || Date.now() < pauseUntil || document.hidden) return;
    const index = state.step + 1;
    if (index > 3) {
        lastKind = "end";
        update({ step: -1 });
        swipeTo((state.lang + 1) % 5);
    } else goStep(index);
}
function syncCycle(): void {
    clearTimeout(startCycle);
    clearInterval(cycle);
    clearTimeout(swipeIn);
    clearTimeout(swipeOut);
    if (motion.matches) {
        update({ x: "0%", ry: "0deg", opacity: 1, transition: "none", mx: 0, my: 0, shotN: 0 });
        return;
    }
    startCycle = setTimeout(() => {
        cycle = setInterval(tick, 1200);
    }, 3600);
}

function checkSeen(): void {
    let changed = false;
    for (const id of ["kc-catalog", "kc-projects", "kc-hackmini", "kc-faq", "kc-cta"]) {
        if (state.seen.has(id)) continue;
        const section = document.getElementById(id);
        if (
            motion.matches ||
            (section && section.getBoundingClientRect().top < window.innerHeight * 0.85)
        ) {
            state.seen.add(id);
            changed = true;
        }
    }
    if (changed) update();
}
window.addEventListener("scroll", checkSeen, { passive: true });
window.addEventListener("resize", checkSeen);

function onAction(action: string, event: Event): void {
    if (action.startsWith("g_")) {
        const index = steps.indexOf(action.slice(2) as Step);
        if (index >= 0) {
            pauseUntil = Date.now() + 5200;
            goStep(index);
        }
    } else if (action === "goAbout") {
        event.preventDefault();
        jump("statement");
    } else if (action === "goCourses") {
        event.preventDefault();
        update({ phase: last });
        glide(coursesTop());
    } else if (action === "toggleVid") {
        if (video.paused) void video.play().catch(() => update({ videoPaused: true }));
        else video.pause();
    }
}
for (const node of root.querySelectorAll<HTMLElement>("[data-landing-click]")) {
    const action = node.dataset.landingClick;
    if (action && action !== "crBack" && action !== "crFwd")
        node.addEventListener("click", (event) => onAction(action, event));
}
for (const node of root.querySelectorAll<HTMLElement>("[data-landing-mouseenter]")) {
    const action = node.dataset.landingMouseenter;
    if (action) node.addEventListener("mouseenter", (event) => onAction(action, event));
}
for (const node of root.querySelectorAll<HTMLElement>("[data-landing-mousemove]")) {
    node.addEventListener("mousemove", (event) => {
        if (motion.matches) return;
        const bounds = node.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        state.mx = (event.clientX - bounds.left) / bounds.width - 0.5;
        state.my = (event.clientY - bounds.top) / bounds.height - 0.5;
        if (!pointerFrame)
            pointerFrame = requestAnimationFrame(() => {
                pointerFrame = 0;
                update();
            });
    });
    node.addEventListener("mouseleave", () => update({ mx: 0, my: 0 }));
}
for (const row of root.querySelectorAll<HTMLElement>("[data-landing-faq]")) {
    const button = element<HTMLButtonElement>(row, "button");
    button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") !== "true";
        for (const other of root.querySelectorAll<HTMLElement>("[data-landing-faq]")) {
            const active = other === row && open;
            element(other, "button").setAttribute("aria-expanded", String(active));
            element<HTMLElement>(other, "p").hidden = !active;
            element<SVGElement>(other, "svg path:last-child").style.opacity = active ? "0" : "1";
        }
    });
}
function syncVideo(): void {
    update({ videoPaused: video.paused });
}
video.addEventListener("play", syncVideo);
video.addEventListener("pause", syncVideo);
video.addEventListener("error", syncVideo);
video.muted = true;
if (motion.matches) video.pause();
else void video.play().catch(syncVideo);
setInterval(() => {
    if (state.phase === "compete" && state.clock > 0 && !motion.matches)
        update({ clock: state.clock - 1 });
}, 1000);
motion.addEventListener("change", () => {
    syncCycle();
    checkSeen();
    if (motion.matches) video.pause();
});
scene.addEventListener("focusin", () => {
    if (state.phase === "hero") pauseUntil = Date.now() + 5200;
});
setupCatalogue(root, (previous, next) => update({ previous, next }));
if (!atTop()) state.phase = last;
update();
checkSeen();
syncCycle();
syncVideo();

async function upcomingEvent(): Promise<void> {
    const title = element(root, "[data-landing-event-title]");
    const url = root.dataset.hackathonsUrl ?? "";
    if (!url) return;
    try {
        const event = await loadNextHackathon(url);
        if (event) title.textContent = `Next: ${event.title}`;
    } catch {
        title.textContent = "Next hackathon";
    }
}
void upcomingEvent();
