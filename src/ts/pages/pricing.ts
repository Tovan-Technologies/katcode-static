import { element } from "../utilities/dom.js";
import { revealPending } from "../utilities/pending-reveal.js";

type Mode = "semester" | "topic" | "project";
interface PreviewModule {
    title: string;
    meta: string;
    topics: string[];
}
const modules: Record<string, PreviewModule> = {
    foundations: {
        title: "Java Foundations",
        meta: "6 topics · 5 projects · Beginner",
        topics: ["Sequence", "Decisions", "Loops", "Methods", "Arrays", "Final project"]
    },
    fundamentals: { title: "Java Fundamentals", meta: "In development", topics: [] }
};
const root = element<HTMLElement>(document, ".pricing");
const moduleSelect = element<HTMLSelectElement>(root, "#p-module");
const topic = element<HTMLSelectElement>(root, "#p-topic");
const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-mode]")];
const cta = element<HTMLAnchorElement>(root, "#selection-cta");
let mode: Mode = "semester";

function selectedModule(): PreviewModule {
    const selected = modules[moduleSelect.value];
    if (!selected) throw new Error("Unknown pricing preview module");
    return selected;
}
function selectTopics(): void {
    const selected = selectedModule();
    topic.replaceChildren(
        ...(selected.topics.length
            ? selected.topics.map((title) => new Option(title, title))
            : [new Option("Topics not yet published", "")])
    );
    topic.disabled = !selected.topics.length;
}
function update(): void {
    const selected = selectedModule();
    element<HTMLElement>(root, "#module-field").hidden = mode === "project";
    element<HTMLElement>(root, "#topic-field").hidden = mode !== "topic";
    element<HTMLElement>(root, "#project-field").hidden = mode !== "project";
    for (const button of buttons)
        button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    element(root, "#selection-title").textContent =
        mode === "project"
            ? "Guided project"
            : mode === "topic"
              ? topic.value || "Topics not yet published"
              : selected.title;
    element(root, "#selection-meta").textContent =
        mode === "project"
            ? "Project-specific learning support"
            : mode === "topic"
              ? selected.title
              : selected.meta;
    element(root, "#selection-price").textContent = "Not yet published";
    element(root, "#selection-status").textContent =
        mode !== "project" && moduleSelect.value === "fundamentals"
            ? "In development"
            : "Price in ZAR";
    cta.textContent = mode === "project" ? "Browse projects" : "View course";
    cta.href = mode === "project" ? "/projects" : "/learn";
}
function change(value: string | undefined, scroll: boolean): void {
    if (value !== "semester" && value !== "topic" && value !== "project") return;
    mode = value;
    update();
    if (scroll) {
        element(root, "#configure").scrollIntoView({
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
        });
        buttons.find((button) => button.dataset.mode === mode)?.focus({ preventScroll: true });
    }
}
for (const button of buttons)
    button.addEventListener("click", () => change(button.dataset.mode, false));
for (const button of root.querySelectorAll<HTMLButtonElement>("[data-choice]")) {
    button.addEventListener("click", () => change(button.dataset.choice, true));
}
moduleSelect.addEventListener("change", () => {
    selectTopics();
    update();
});
topic.addEventListener("change", update);
selectTopics();
update();
revealPending(
    root.querySelectorAll<HTMLElement>("[data-reveal]"),
    0.08,
    (target) => target.getBoundingClientRect().top > innerHeight - 25
);
