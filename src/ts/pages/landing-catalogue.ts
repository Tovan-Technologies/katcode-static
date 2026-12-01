import { loadCatalogue } from "../services/catalogue.service.js";
import type { Course } from "../models/catalogue.js";
import { shapeUrl, statusLabel } from "../components/catalogue-card.js";
import { element, cloneTemplate, setText } from "../utilities/dom.js";

export function setupCatalogue(
    root: HTMLElement,
    onScroll: (previous: boolean, next: boolean) => void
): void {
    const row = element<HTMLElement>(root, "#kc-crow");
    const filters = element<HTMLElement>(root, "#kc-catalog .kc-chips");
    const status = element<HTMLElement>(root, "#landing-catalogue-status");
    const message = element<HTMLElement>(status, "#landing-catalogue-message");
    const retry = element<HTMLButtonElement>(status, "#landing-catalogue-retry");
    const prev = element<HTMLButtonElement>(root, '[data-landing-click="crBack"]');
    const next = element<HTMLButtonElement>(root, '[data-landing-click="crFwd"]');
    let courses: Course[] = [];
    let selected: string | null = null;
    let loading = false;
    function updateNavigation(): void {
        const p = row.scrollLeft > 4;
        const n = row.scrollLeft + row.clientWidth < row.scrollWidth - 4;
        prev.disabled = !p;
        next.disabled = !n;
        onScroll(p, n);
    }
    function showStatus(value: string, canRetry = false): void {
        status.hidden = !value;
        message.textContent = value;
        retry.hidden = !canRetry;
    }
    function renderCourse(course: Course, index: number): HTMLElement {
        const card = cloneTemplate<HTMLElement>("landing-course-template");
        const cover = element<HTMLAnchorElement>(card, ".kc-ccover");
        const cta = element<HTMLAnchorElement>(card, ".kc-cbtn");
        cover.style.background = `var(--cv-${course.shape})`;
        cover.setAttribute("aria-label", course.title);
        element<HTMLImageElement>(cover, "img").src = shapeUrl(course.shape);
        for (const node of card.querySelectorAll<HTMLElement>(".kc-ccode, .kc-cmark, .kc-ccat"))
            node.style.color = `var(--ink-${course.shape})`;
        setText(card, ".kc-ccode", course.code);
        setText(card, ".kc-cmark", course.mark);
        setText(card, ".kc-ccat", course.category);
        setText(card, ".kc-ctitle a", course.title);
        setText(card, ".kc-cblurb", course.description);
        setText(card, ".kc-cbadge", statusLabel(course.status));
        setText(
            card,
            ".kc-cprice",
            course.status === "available" && course.freeToStart
                ? "Free to start"
                : statusLabel(course.status)
        );
        cta.textContent = course.status === "available" ? "Explore course" : "Get notified";
        cta.href =
            course.status === "available"
                ? "/learn"
                : `/notifications?course=${encodeURIComponent(course.id)}`;
        card.classList.toggle("kc-cfeat", selected === null && index === 0);
        card.style.setProperty("--d", `${(index * 0.07).toFixed(2)}s`);
        return card;
    }
    function render(): void {
        const visible = courses.filter(
            (course) => selected === null || course.category === selected
        );
        row.replaceChildren(...visible.map(renderCourse));
        row.scrollLeft = 0;
        showStatus(visible.length ? "" : "No courses are available in this category.");
        updateNavigation();
    }
    function renderFilters(): void {
        filters.replaceChildren();
        for (const category of [null, ...new Set(courses.map((course) => course.category))]) {
            const button = cloneTemplate<HTMLButtonElement>("landing-filter-template");
            button.textContent = category ?? "All";
            button.setAttribute("aria-pressed", String(category === selected));
            button.addEventListener("click", () => {
                selected = category;
                for (const other of filters.querySelectorAll("button"))
                    other.setAttribute("aria-pressed", String(other === button));
                render();
            });
            filters.append(button);
        }
    }
    async function refresh(): Promise<void> {
        if (loading) return;
        loading = true;
        retry.disabled = true;
        courses = [];
        filters.replaceChildren();
        row.replaceChildren();
        updateNavigation();
        try {
            const coursesUrl = root.dataset.coursesUrl ?? "";
            const modulesUrl = root.dataset.modulesUrl ?? "";
            if (!coursesUrl || !modulesUrl) {
                showStatus("The course catalogue is not available yet.");
                return;
            }
            showStatus("Loading courses…");
            const catalogue = await loadCatalogue(coursesUrl, modulesUrl);
            courses = catalogue.courses;
            selected = null;
            renderFilters();
            render();
        } catch {
            showStatus("Unable to load the course catalogue. Please try again.", true);
        } finally {
            loading = false;
            retry.disabled = false;
        }
    }
    function scroll(direction: number): void {
        row.scrollBy({
            left: direction * row.clientWidth * 0.9,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto"
                : "smooth"
        });
    }
    prev.addEventListener("click", () => scroll(-1));
    next.addEventListener("click", () => scroll(1));
    row.addEventListener("scroll", updateNavigation, { passive: true });
    window.addEventListener("resize", updateNavigation);
    retry.addEventListener("click", () => void refresh());
    void refresh();
}
