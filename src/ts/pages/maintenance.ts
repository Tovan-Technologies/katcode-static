import { element } from "../utilities/dom.js";
import { enablePointerDepth } from "../utilities/pointer-depth.js";

element<HTMLButtonElement>(document, "#mt-retry").addEventListener("click", () =>
    location.reload()
);
enablePointerDepth(element<HTMLElement>(document, "main"));
