import { element } from "../utilities/dom.js";
import { loadNextHackathon } from "../services/hackathon-catalogue.service.js";

const root = element<HTMLElement>(document, "#kc-hackathons");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const title = element(root, "#hk-next-title");
const message = element(root, "#hk-next-message");
const retry = element<HTMLButtonElement>(root, "#hk-next-retry");

async function refresh(): Promise<void> {
    const url = root.dataset.hackathonsUrl ?? "";
    title.textContent = "Next hackathon";
    retry.hidden = true;
    retry.disabled = true;
    try {
        if (!url) {
            message.textContent = "Details are not available yet.";
            return;
        }
        message.textContent = "Loading hackathon details…";
        const next = await loadNextHackathon(url);
        if (!next) {
            message.textContent = "No upcoming hackathon has been announced.";
            return;
        }
        title.textContent = `Next: ${next.title}`;
        message.textContent = next.description;
    } catch {
        message.textContent = "Unable to load hackathon details. Please try again.";
        retry.hidden = false;
    } finally {
        retry.disabled = false;
    }
}

function demoClock(): void {
    const duration = 8 * 3600;
    const start = 5 * 3600 + 42 * 60 + 15;
    const began = performance.now();
    const clock = element(root, ".hk-clock");
    const bar = element<HTMLElement>(root, ".hk-bar > div");
    const window = element(root, ".hk-win");
    function update(): void {
        const elapsed = Math.floor((performance.now() - began) / 1000);
        const remaining = start - (elapsed % (start + 1));
        const hours = Math.floor(remaining / 3600);
        const minutes = Math.floor(remaining / 60) % 60;
        clock.textContent = [hours, minutes, remaining % 60]
            .map((n) => String(n).padStart(2, "0"))
            .join(":");
        bar.style.width = `${(100 * (1 - remaining / duration)).toFixed(1)}%`;
        window.setAttribute(
            "aria-label",
            `Illustrative hackathon countdown: ${hours} hours ${minutes} minutes, a team of three, a sample challenge and a checklist`
        );
    }
    let timer: ReturnType<typeof setInterval> | undefined;
    function sync(): void {
        if (timer !== undefined) clearInterval(timer);
        timer = undefined;
        update();
        if (!motion.matches) timer = setInterval(update, 1000);
    }
    motion.addEventListener("change", sync);
    sync();
}

function notificationForms(): void {
    const closed = element<HTMLElement>(root, "[data-notify-closed]");
    const top = element<HTMLFormElement>(root, "[data-notify-form]");
    const bottom = element<HTMLFormElement>(root, "[data-notify-bottom]");
    for (const trigger of root.querySelectorAll<HTMLButtonElement>('[data-action="openNotify"]')) {
        trigger.addEventListener("click", () => {
            closed.hidden = true;
            top.hidden = false;
            top.scrollIntoView({ behavior: "auto", block: "center" });
            element<HTMLInputElement>(top, "input").focus({ preventScroll: true });
        });
    }
    for (const [form, selector] of [
        [top, "#hk-notify-error-1"],
        [bottom, "#hk-notify-error-2"]
    ] as const) {
        const input = element<HTMLInputElement>(form, "input");
        const error = element<HTMLElement>(root, selector);
        input.setAttribute("aria-describedby", error.id);
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const email = input.value.trim();
            const valid = email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            input.setAttribute("aria-invalid", String(!valid));
            error.textContent = valid
                ? "Notification registration is not connected yet."
                : "Enter an email like name@example.com.";
            error.hidden = false;
        });
        input.addEventListener("input", () => {
            error.hidden = true;
            input.removeAttribute("aria-invalid");
        });
    }
    element(root, '[data-action="toMini"]').addEventListener("click", () => {
        element(root, "#hk-mini").scrollIntoView({
            behavior: motion.matches ? "auto" : "smooth",
            block: "start"
        });
    });
}

function videoControls(): void {
    const video = element<HTMLVideoElement>(root, "#hk-vid");
    const button = element<HTMLButtonElement>(root, ".hk-vbtn");
    const pause = element<SVGElement>(button, '[data-video-icon="pause"]');
    const play = element<SVGElement>(button, '[data-video-icon="play"]');
    function sync(): void {
        const paused = video.paused || video.ended;
        button.setAttribute("aria-label", paused ? "Play video" : "Pause video");
        pause.toggleAttribute("hidden", paused);
        play.toggleAttribute("hidden", !paused);
    }
    function reduce(): void {
        if (motion.matches) {
            video.autoplay = false;
            video.pause();
        }
        sync();
    }
    button.addEventListener("click", () => {
        if (video.paused) void video.play().catch(sync);
        else video.pause();
    });
    for (const event of ["play", "pause", "ended", "error", "loadedmetadata"])
        video.addEventListener(event, sync);
    motion.addEventListener("change", reduce);
    reduce();
}

function faqs(): void {
    const entries = [...root.querySelectorAll<HTMLElement>(".kc-faq")];
    for (const entry of entries) {
        const button = element<HTMLButtonElement>(entry, ".kc-fq");
        const panel = element<HTMLElement>(entry, ".kc-fa");
        panel.id = `hk-faq-answer-${entries.indexOf(entry) + 1}`;
        button.setAttribute("aria-controls", panel.id);
        panel.inert = entry.dataset.open !== "true";
        button.addEventListener("click", () => {
            const open = entry.dataset.open !== "true";
            for (const other of entries) {
                const active = other === entry && open;
                other.dataset.open = String(active);
                element(other, ".kc-fq").setAttribute("aria-expanded", String(active));
                element<HTMLElement>(other, ".kc-fa").inert = !active;
            }
        });
    }
}

function syncTheme(): void {
    root.dataset.theme = document.documentElement.dataset.theme ?? "light";
}
new MutationObserver(syncTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
});
syncTheme();
demoClock();
notificationForms();
videoControls();
faqs();
retry.addEventListener("click", () => void refresh());
void refresh();
