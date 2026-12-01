import { element } from "../utilities/dom.js";
import { revealPending } from "../utilities/pending-reveal.js";

const root = element<HTMLElement>(document, ".updates");
const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-filter]")];
const items = [...root.querySelectorAll<HTMLElement>("[data-category]")];
const countLabel = element(root, "#u-count");
for (const button of buttons) {
    button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        for (const candidate of buttons) {
            candidate.setAttribute("aria-pressed", String(candidate === button));
        }
        let count = 0;
        for (const item of items) {
            item.hidden = filter !== "all" && item.dataset.category !== filter;
            if (!item.hidden) count++;
        }
        countLabel.textContent = `Showing ${count} ${count === 1 ? "update" : "updates"}`;
    });
}
const form = element<HTMLFormElement>(root, ".u-form");
const status = element(root, "#u-status");
form.addEventListener("submit", (event) => {
    event.preventDefault();
    const checked = root.querySelectorAll('input[name="interest"]:checked');
    status.textContent = checked.length
        ? "Email registration is not available yet. Your email has not been submitted or stored."
        : "Please select at least one update category.";
});
revealPending(root.querySelectorAll<HTMLElement>("[data-reveal]"), 0.09);
element<HTMLButtonElement>(form, 'button[type="submit"]').disabled = false;
const topic = new URLSearchParams(location.search).get("topic");
const interests = [...form.querySelectorAll<HTMLInputElement>('input[name="interest"]')];
const match = interests.find((interest) => interest.value === topic);
if (match) {
    for (const interest of interests) interest.checked = interest === match;
}
