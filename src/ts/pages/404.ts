import { element } from "../utilities/dom.js";
import { enablePointerDepth } from "../utilities/pointer-depth.js";

const back = element<HTMLButtonElement>(document, "#nf-back");
const explore = element<HTMLAnchorElement>(document, "#nf-explore");
try {
    if (
        document.referrer &&
        location.origin !== "null" &&
        new URL(document.referrer).origin === location.origin &&
        history.length > 1
    ) {
        back.hidden = false;
        explore.hidden = true;
        back.addEventListener("click", () => history.back());
    }
} catch {}
enablePointerDepth(element<HTMLElement>(document, "main"));
