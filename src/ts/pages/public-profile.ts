import { element } from "../utilities/dom.js";

const root = element<HTMLElement>(document, "#kc-public-profile");
const owner = element<HTMLElement>(root, ".pp-owner");
const dismiss = element<HTMLButtonElement>(owner, "#pp-hide-owner");

dismiss.addEventListener("click", () => {
    owner.hidden = true;
});

const themeObserver = new MutationObserver(() => {
    root.dataset.theme = document.documentElement.dataset.theme ?? "light";
});
themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
});
root.dataset.theme = document.documentElement.dataset.theme ?? "light";
