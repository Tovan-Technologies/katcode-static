import type { Project } from "../models/project.js";
import { loadProjects } from "../services/project-catalogue.service.js";
import { renderCover, statusLabel, shapeUrl } from "../components/catalogue-card.js";
import { cloneTemplate, element, setText } from "../utilities/dom.js";

const root = element<HTMLElement>(document, "#kc-projects");
const listView = element<HTMLElement>(root, "#projects-list");
const detailView = element<HTMLElement>(root, "#projects-detail");
const grid = element<HTMLElement>(root, ".pp-grid");
const startTile = element<HTMLElement>(root, "#projects-start");
const portfolio = element<HTMLElement>(root, ".pp-tiles");
const portfolioMessage = element<HTMLElement>(root, "#projects-portfolio-message");
const statusBox = element<HTMLElement>(root, "#projects-status");
const retry = element<HTMLButtonElement>(root, "#projects-retry");
const video = element<HTMLVideoElement>(root, "#kv-pv");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const priceFormatter = new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" });
type Filter = "all" | "course" | "plan";
let projects: Project[] = [];
let filter: Filter = "all";
let returnFocus: HTMLElement | null = null;
let resumeVideo = false;

function kind(project: Project): "course" | "plan" {
    return project.kind === "module" ? "course" : "plan";
}

function badge(project: Project): string {
    return project.kind === "module" ? `In ${project.moduleTitle}` : "Guided project";
}

function price(project: Project): string {
    if (project.status !== "available") return statusLabel(project.status);
    if (project.kind === "module") return "Included";
    return project.priceMinor === null
        ? "Price not yet published"
        : priceFormatter.format(project.priceMinor / 100);
}

function showStatus(message: string, canRetry = false): void {
    statusBox.hidden = message === "";
    setText(statusBox, "#projects-message", message);
    retry.hidden = !canRetry;
}

function fillMilestones(container: HTMLElement, project: Project, template: string): void {
    container.replaceChildren();
    for (const [index, milestone] of project.milestones.entries()) {
        const row = cloneTemplate<HTMLLIElement>(template);
        const fields = row.querySelectorAll("span, b");
        if (fields[0]) fields[0].textContent = String(index + 1);
        if (fields[1]) fields[1].textContent = milestone.title;
        if (fields[2]) fields[2].textContent = milestone.description;
        container.append(row);
    }
}

function applyMeta(parent: ParentNode, project: Project, detail = false): void {
    const values = [`${project.milestones.length} milestones`, project.duration, project.level];
    if (detail) values.unshift(project.topics.join(", "));
    parent.querySelectorAll<HTMLElement>(".pp-meta span").forEach((field, index) => {
        field.textContent = values[index] ?? "";
    });
}

function attachOpen(parent: ParentNode, project: Project): void {
    for (const control of parent.querySelectorAll<HTMLButtonElement>("[data-open-project]")) {
        control.addEventListener("click", () => openProject(project, control));
    }
}

function renderCard(project: Project, featured: boolean, index: number): HTMLElement {
    const card = cloneTemplate<HTMLElement>(
        featured ? "projects-feature-template" : "projects-card-template"
    );
    renderCover(card, project);
    const cover = element<HTMLButtonElement>(card, ".pp-cover");
    cover.setAttribute("aria-label", `See the milestones for ${project.title}`);
    const cardBadge = element<HTMLElement>(card, ".pp-badge");
    cardBadge.dataset.kind = kind(project);
    cardBadge.textContent = badge(project);
    const category = element<HTMLElement>(card, ".pp-cat");
    category.style.color = `var(--ink-${project.shape})`;
    category.textContent = project.topics.join(", ");
    setText(card, ".pp-title button", project.title);
    setText(card, ".pp-blurb", project.description);
    const cost = element<HTMLElement>(card, ".pp-price");
    cost.dataset.kind = kind(project);
    cost.textContent = price(project);
    card.style.setProperty("--d", `${0.04 * (index % 6)}s`);
    applyMeta(card, project);
    if (featured)
        fillMilestones(element(card, ".pp-fms"), project, "projects-feature-milestone-template");
    attachOpen(card, project);
    return card;
}

function renderFilters(): void {
    const moduleCount = projects.filter((project) => project.kind === "module").length;
    const guidedCount = projects.length - moduleCount;
    const labels: Record<Filter, string> = {
        all: `All ${projects.length}`,
        course: `Included projects ${moduleCount}`,
        plan: `Guided projects ${guidedCount}`
    };
    for (const button of root.querySelectorAll<HTMLButtonElement>("[data-filter]")) {
        const value = button.dataset.filter as Filter;
        button.textContent = labels[value];
        button.setAttribute("aria-pressed", String(value === filter));
    }
    const facts = element(root, ".kc-bfacts");
    facts.replaceChildren();
    for (const value of [`${moduleCount} included projects`, `${guidedCount} guided projects`]) {
        const field = document.createElement("span");
        field.textContent = value;
        facts.append(field);
    }
}

function renderGrid(): void {
    const selected = projects.filter((project) => filter === "all" || kind(project) === filter);
    const featured = selected.find((project) => project.featured && project.kind === "module");
    const ordered = featured
        ? [featured, ...selected.filter((project) => project !== featured)]
        : selected;
    grid.replaceChildren(
        ...ordered.map((project, index) => renderCard(project, project === featured, index)),
        startTile
    );
    startTile.hidden = selected.length === 0 || filter === "course";
    showStatus(selected.length ? "" : "No published projects match this selection.");
    renderFilters();
}

function renderPortfolio(): void {
    const examples = projects.filter((project) => project.kind === "module").slice(0, 5);
    portfolio.replaceChildren(portfolioMessage);
    portfolioMessage.hidden = examples.length > 0;
    for (const [index, project] of examples.entries()) {
        const card = cloneTemplate<HTMLElement>("projects-portfolio-template");
        card.dataset.wide = String(index === 4);
        setText(card, ".pp-tname", project.repositorySlug);
        setText(card, ".pp-tdesc", project.description);
        const language = element(card, ".pp-lang");
        language.replaceChildren(
            document.createElement("i"),
            document.createTextNode(project.category)
        );
        portfolio.append(card);
    }
}

function openProject(project: Project, trigger: HTMLElement): void {
    if (listView.hidden === false) {
        returnFocus = trigger;
        resumeVideo = !video.paused;
        video.pause();
    }
    const hero = element<HTMLElement>(detailView, ".pp-dhero");
    hero.style.background = `var(--cv-${project.shape})`;
    const code = element<HTMLElement>(hero, ".pp-dcode");
    code.style.color = `var(--ink-${project.shape})`;
    code.textContent = project.code;
    element<HTMLImageElement>(hero, ".pp-dshape").src = shapeUrl(project.shape);
    const detailBadge = element<HTMLElement>(hero, ".pp-badge");
    detailBadge.textContent = badge(project);
    detailBadge.dataset.kind = kind(project);
    setText(hero, ".pp-dh1", project.title);
    setText(hero, ".pp-ddesc", project.description);
    applyMeta(hero, project, true);
    setText(detailView, ".pp-io > div:first-child b", project.input);
    setText(detailView, ".pp-io > div:last-child b", project.output);
    setText(detailView, ".pp-rname", `your-github / ${project.repositorySlug}`);
    setText(detailView, "#projects-detail-price b", price(project));
    setText(detailView, "#projects-detail-price span", project.accessNote);
    fillMilestones(element(detailView, ".pp-ladder"), project, "projects-milestone-template");
    const more = element<HTMLElement>(detailView, ".pp-mgrid");
    more.replaceChildren();
    const related = projects
        .filter((other) => other.id !== project.id && other.kind === project.kind)
        .slice(0, 3);
    for (const other of related) {
        const button = cloneTemplate<HTMLButtonElement>("projects-related-template");
        button.style.background = `var(--cv-${other.shape})`;
        element<HTMLImageElement>(button, "img").src = shapeUrl(other.shape);
        setText(button, "b", other.title);
        setText(button, "span", other.description);
        button.addEventListener("click", () => openProject(other, button));
        more.append(button);
    }
    element<HTMLElement>(detailView, ".pp-dmore").hidden = related.length === 0;
    listView.hidden = true;
    detailView.hidden = false;
    window.scrollTo({ top: 0, behavior: "instant" });
    const heading = element<HTMLElement>(hero, ".pp-dh1");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
}

function backToList(): void {
    detailView.hidden = true;
    listView.hidden = false;
    if (resumeVideo && !reducedMotion.matches) void video.play().catch(() => undefined);
    element(root, "#pp-all").scrollIntoView({ block: "start" });
    returnFocus?.focus({ preventScroll: true });
}

async function refresh(): Promise<void> {
    retry.disabled = true;
    showStatus("Loading projects…");
    try {
        const url = root.dataset.projectsUrl ?? "";
        if (!url) {
            showStatus("The project catalogue is not available yet.");
            return;
        }
        projects = await loadProjects(url);
        filter = "all";
        renderGrid();
        renderPortfolio();
    } catch {
        projects = [];
        renderGrid();
        renderPortfolio();
        showStatus("Unable to load the project catalogue. Please try again.", true);
    } finally {
        retry.disabled = false;
    }
}

function initialiseVideo(): void {
    const button = element<HTMLButtonElement>(root, ".kv-play");
    const pauseIcon = element<SVGElement>(button, '[data-video-icon="pause"]');
    const playIcon = element<SVGElement>(button, '[data-video-icon="play"]');
    const chapters = [
        { title: "Pick up where you left off", start: 0 },
        { title: "Map the logic", start: 6.3 },
        { title: "Write the code", start: 11.6 },
        { title: "Run the checks", start: 22.4 },
        { title: "Commit the milestone", start: 26.2 }
    ];
    const list = element(root, ".kv-chaps");
    const controls = chapters.map((chapter, index) => {
        const row = cloneTemplate<HTMLLIElement>("projects-chapter-template");
        const control = element<HTMLButtonElement>(row, "button");
        setText(row, ".kv-cn", String(index + 1));
        setText(row, ".kv-ct", chapter.title);
        control.addEventListener("click", () => {
            video.currentTime = chapter.start + 0.05;
            void video.play().catch(update);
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
            const control = controls[index];
            if (!control) return;
            const end =
                chapters[index + 1]?.start ??
                (Number.isFinite(video.duration) ? video.duration : 33.7);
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
        if (video.paused) void video.play().catch(update);
        else video.pause();
    });
    for (const event of ["timeupdate", "play", "pause", "loadedmetadata", "seeked"])
        video.addEventListener(event, update);
    if (reducedMotion.matches) {
        video.autoplay = false;
        video.pause();
    }
    update();
}

new MutationObserver(() => {
    root.dataset.theme = document.documentElement.dataset.theme ?? "light";
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
root.dataset.theme = document.documentElement.dataset.theme ?? "light";
for (const button of root.querySelectorAll<HTMLButtonElement>("[data-filter]")) {
    button.addEventListener("click", () => {
        if (retry.disabled || !projects.length) return;
        filter = button.dataset.filter as Filter;
        renderGrid();
    });
}
const faqs = [...root.querySelectorAll<HTMLElement>(".kc-faq")];
for (const faq of faqs) {
    element<HTMLElement>(faq, ".kc-fa").inert = true;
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
element(root, '[data-action="browse"]').addEventListener("click", () => {
    element(root, "#pp-all").scrollIntoView({
        behavior: reducedMotion.matches ? "auto" : "smooth"
    });
});
element(root, '[data-action="back"]').addEventListener("click", backToList);
retry.addEventListener("click", () => void refresh());
initialiseVideo();
void refresh();
