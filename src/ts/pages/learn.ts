import type { Catalogue, Course, Module, Topic } from "../models/catalogue.js";
import { loadCatalogue } from "../services/catalogue.service.js";
import {
    cloneTemplate,
    element,
    renderCover,
    setText,
    statusLabel
} from "../components/catalogue-card.js";

const root = element<HTMLElement>(document, "#kc-learn");
const modulesContainer = element<HTMLElement>(root, "#learn-modules");
const coursesContainer = element<HTMLElement>(root, "#learn-courses");
const courseGrid = element<HTMLElement>(coursesContainer, ".lp-soon");
const filterBar = element<HTMLElement>(root, ".kc-chips");
const statusBox = element<HTMLElement>(root, "#learn-catalogue-status");
const retry = element<HTMLButtonElement>(root, "#learn-catalogue-retry");
const notice = element<HTMLElement>(root, "#lp-notify");
const email = element<HTMLInputElement>(notice, "#lp-nin");
const emailStatus = element<HTMLElement>(notice, ".hk-nerr");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let catalogue: Catalogue | undefined;
let category: string | null = null;
let notificationTrigger: HTMLElement | undefined;

function scrollTo(target: HTMLElement, block: ScrollLogicalPosition = "start"): void {
    target.scrollIntoView({ behavior: motion.matches ? "auto" : "smooth", block });
}

function showStatus(message: string, canRetry = false): void {
    statusBox.hidden = !message;
    setText(statusBox, "#learn-catalogue-message", message);
    retry.hidden = !canRetry;
}

function openNotification(name: string, trigger: HTMLElement): void {
    notificationTrigger = trigger;
    notice.hidden = false;
    emailStatus.hidden = true;
    setText(notice, ".lp-ntext b", `Get an email when ${name} opens`);
    scrollTo(notice, "center");
    email.focus({ preventScroll: true });
}

function closeNotification(): void {
    notice.hidden = true;
    emailStatus.hidden = true;
    notificationTrigger?.focus({ preventScroll: true });
}

function validateEmail(): void {
    emailStatus.hidden = false;
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    emailStatus.textContent = valid
        ? "Registration is not connected yet. Please try again when it becomes available."
        : "Enter an email like name@example.com.";
    email.setAttribute("aria-invalid", String(!valid));
}

function renderModule(module: Module): HTMLElement {
    const available = module.status === "available";
    const card = cloneTemplate<HTMLElement>(
        available ? "learn-module-0-template" : "learn-module-1-template"
    );
    renderCover(card, module);
    setText(card, ".lp-mnum", `Module ${module.number}`);
    setText(card, ".lp-mtitle", module.title);
    setText(card, ".lp-mblurb", module.description);
    const metadata = element(card, ".lp-mmeta");
    const lessonCount = module.topics.reduce((sum, topic) => sum + topic.lessons.length, 0);
    const values = available
        ? [`${lessonCount} lessons`, `${module.topics.length} topics`, ...module.metadata]
        : module.metadata;
    for (const value of values) {
        const span = document.createElement("span");
        span.textContent = value;
        metadata.append(span);
    }
    if (available) {
        setText(card, ".lp-free", module.freeToStart ? "Free to start" : "Available now");
        const link = element<HTMLAnchorElement>(card, ".lp-mfoot a");
        link.href = module.freeToStart ? "/sign-up" : "/pricing";
        link.textContent = module.freeToStart
            ? `Start Module ${module.number} free`
            : "View pricing";
    } else {
        setText(card, ".lp-dev", statusLabel(module.status));
        const button = element<HTMLButtonElement>(card, ".lp-ask");
        button.addEventListener("click", () => openNotification(module.title, button));
    }
    return card;
}

function renderOutline(module: Module): HTMLElement {
    const outline = cloneTemplate<HTMLDetailsElement>("learn-outline-template");
    const topics = element<HTMLElement>(outline, ".lp-topics");
    const panel = element<HTMLElement>(outline, ".lp-lessons");
    const lessons = element<HTMLOListElement>(panel, "ol");
    const count = module.topics.reduce((sum, topic) => sum + topic.lessons.length, 0);
    setText(outline, "[data-outline-title]", `View ${module.title} course outline`);
    setText(outline, "summary span", `${module.topics.length} topics · ${count} lessons`);
    setText(outline, ".lp-mlearn", module.outline);
    topics.setAttribute("aria-label", `Topics in ${module.title}`);
    const buttons: HTMLButtonElement[] = [];

    function select(topic: Topic, index: number): void {
        buttons.forEach((button, i) => {
            button.setAttribute("aria-selected", String(i === index));
            button.tabIndex = i === index ? 0 : -1;
        });
        panel.setAttribute("aria-label", topic.title);
        setText(panel, ".lp-lhead b", topic.title);
        setText(panel, ".lp-lhead span", `${topic.lessons.length} lessons`);
        lessons.replaceChildren();
        topic.lessons.forEach((lesson, i) => {
            const row = document.createElement("li");
            const number = document.createElement("span");
            number.textContent = String(i + 1);
            row.append(number, document.createTextNode(lesson));
            lessons.append(row);
        });
    }

    module.topics.forEach((topic, index) => {
        const button = cloneTemplate<HTMLButtonElement>("learn-topic-template");
        element<HTMLElement>(button, ".mkc").dataset.s = topic.shape;
        setText(button, "b", topic.title);
        setText(button, "em", `${topic.lessons.length} lessons`);
        button.addEventListener("click", () => select(topic, index));
        button.addEventListener("keydown", (event) => {
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const last = module.topics.length - 1;
            const next =
                event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? last
                      : event.key === "ArrowRight"
                        ? (index + 1) % (last + 1)
                        : (index + last) % (last + 1);
            const selected = module.topics[next];
            if (selected) {
                select(selected, next);
                buttons[next]?.focus();
            }
        });
        buttons.push(button);
        topics.append(button);
    });
    const initial = module.topics[1] ?? module.topics[0];
    if (initial) select(initial, module.topics.length > 1 ? 1 : 0);
    return outline;
}

function renderCourse(course: Course): HTMLElement {
    const card = cloneTemplate<HTMLElement>("learn-course-template");
    renderCover(card, course);
    const label = element<HTMLElement>(card, ".pp-cat");
    label.textContent = course.category;
    label.style.color = `var(--ink-${course.shape})`;
    setText(card, ".pp-title", course.title);
    setText(card, ".pp-blurb", course.description);
    setText(card, ".lp-dev", statusLabel(course.status));
    const button = element<HTMLButtonElement>(card, ".lp-ask");
    if (course.status === "available") {
        const link = document.createElement("a");
        link.className = button.className;
        link.href = course.freeToStart ? "/sign-up" : "/pricing";
        link.textContent = course.freeToStart ? "Start learning free" : "View pricing";
        button.replaceWith(link);
    } else {
        button.addEventListener("click", () => openNotification(course.title, button));
    }
    return card;
}

function renderCatalogue(): void {
    if (!catalogue) return;
    const matches = (entry: { category: string }) =>
        category === null || entry.category === category;
    const modules = catalogue.modules.filter(matches);
    const moduleCourses = new Set(catalogue.modules.map((entry) => entry.courseId));
    const courses = catalogue.courses.filter(
        (entry) => matches(entry) && !moduleCourses.has(entry.id)
    );
    modulesContainer.replaceChildren(...modules.map(renderModule));
    for (const module of modules) {
        if (module.status === "available" && module.topics.length)
            modulesContainer.append(renderOutline(module));
    }
    courseGrid.replaceChildren(...courses.map(renderCourse));
    modulesContainer.hidden = !modules.length;
    coursesContainer.hidden = !courses.length;
    showStatus(
        modules.length || courses.length
            ? ""
            : "No courses or modules are available in this category."
    );
}

function renderFilters(): void {
    if (!catalogue) return;
    const categories = [
        ...new Set([...catalogue.courses, ...catalogue.modules].map((entry) => entry.category))
    ];
    filterBar.replaceChildren();
    for (const value of [null, ...categories]) {
        const button = cloneTemplate<HTMLButtonElement>("learn-filter-template");
        button.textContent = value ?? "All";
        button.setAttribute("aria-pressed", String(value === category));
        button.addEventListener("click", () => {
            category = value;
            filterBar
                .querySelectorAll("button")
                .forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
            closeNotification();
            renderCatalogue();
        });
        filterBar.append(button);
    }
}

async function refresh(): Promise<void> {
    retry.disabled = true;
    showStatus("Loading courses and modules…");
    const coursesUrl = root.dataset.coursesUrl ?? "";
    const modulesUrl = root.dataset.modulesUrl ?? "";
    if (!coursesUrl || !modulesUrl) {
        showStatus("The course catalogue is not available yet.");
        retry.disabled = false;
        return;
    }
    try {
        catalogue = await loadCatalogue(coursesUrl, modulesUrl);
        category = null;
        renderFilters();
        renderCatalogue();
    } catch {
        showStatus("Unable to load the course catalogue. Please try again.", true);
    } finally {
        retry.disabled = false;
    }
}

function initialiseVideo(): void {
    const video = element<HTMLVideoElement>(root, "#kv-lv");
    const button = element<HTMLButtonElement>(root, ".kv-play");
    const pauseIcon = element<SVGElement>(button, '[data-video-icon="pause"]');
    const playIcon = element<SVGElement>(button, '[data-video-icon="play"]');
    const chapters = [
        { title: "Read the problem", start: 0 },
        { title: "Map it in shapes", start: 1.8 },
        { title: "Check the logic", start: 28 },
        { title: "Write the code", start: 42 }
    ];
    const list = element(root, ".kv-chaps");
    const buttons = chapters.map((chapter, index) => {
        const row = cloneTemplate<HTMLLIElement>("learn-chapter-template");
        const control = element<HTMLButtonElement>(row, "button");
        setText(row, ".kv-cn", String(index + 1));
        setText(row, ".kv-ct", chapter.title);
        control.addEventListener("click", () => {
            video.currentTime = chapter.start + 0.05;
            void video.play().catch(() => update());
            update();
        });
        list.append(row);
        return control;
    });
    function update(): void {
        const time = video.currentTime;
        const current = chapters.reduce(
            (selected, chapter, index) => (time >= chapter.start ? index : selected),
            0
        );
        chapters.forEach((chapter, index) => {
            const control = buttons[index];
            if (!control) return;
            const end =
                chapters[index + 1]?.start ??
                (Number.isFinite(video.duration) ? video.duration : 59.5);
            const progress =
                index < current
                    ? 100
                    : index > current
                      ? 0
                      : Math.min(
                            100,
                            Math.max(
                                0,
                                ((time - chapter.start) / Math.max(0.1, end - chapter.start)) * 100
                            )
                        );
            control.setAttribute("aria-current", String(index === current));
            element<HTMLElement>(control, ".kv-cb i").style.width = `${progress}%`;
        });
        button.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
        pauseIcon.toggleAttribute("hidden", video.paused);
        playIcon.toggleAttribute("hidden", !video.paused);
    }
    button.addEventListener("click", () => {
        if (video.paused) void video.play().catch(() => update());
        else video.pause();
    });
    for (const event of ["timeupdate", "play", "pause", "loadedmetadata", "seeked"])
        video.addEventListener(event, update);
    if (motion.matches) video.pause();
    update();
}

const themeObserver = new MutationObserver(() => {
    root.dataset.theme = document.documentElement.dataset.theme ?? "light";
});
themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
});
root.dataset.theme = document.documentElement.dataset.theme ?? "light";

const faqs = [...root.querySelectorAll<HTMLElement>(".kc-faq")];
for (const faq of faqs) {
    element(faq, ".kc-fq").addEventListener("click", () => {
        const open = faq.dataset.open !== "true";
        for (const other of faqs) {
            const active = other === faq && open;
            other.dataset.open = String(active);
            element(other, ".kc-fq").setAttribute("aria-expanded", String(active));
            element<HTMLElement>(other, ".kc-fa").inert = !active;
        }
    });
}
for (const button of root.querySelectorAll<HTMLElement>("[data-scroll-to]")) {
    button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.scrollTo ?? "");
        if (target) scrollTo(target);
    });
}
element(notice, "#learn-notify-close").addEventListener("click", closeNotification);
element(notice, "#learn-notify-send").addEventListener("click", validateEmail);
email.addEventListener("keydown", (event) => {
    if (event.key === "Enter") validateEmail();
});
retry.addEventListener("click", () => void refresh());
initialiseVideo();
void refresh();
