import { element } from "../utilities/dom.js";

const topic = element<HTMLSelectElement>(document, "#topic");
const requested = new URLSearchParams(location.search).get("topic");
if (requested !== null && [...topic.options].some((option) => option.value === requested)) {
    topic.value = requested;
}
const message = element<HTMLTextAreaElement>(document, "#message");
const counter = element<HTMLElement>(document, "#counter");
const form = element<HTMLFormElement>(document, "#contact-form");
const status = element<HTMLElement>(document, "#form-status");
message.addEventListener("input", () => {
    counter.textContent = `${message.value.length} / 3000`;
});
form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent =
        "Online enquiry delivery is not available yet. Nothing was sent. You can use WhatsApp to contact us.";
    status.hidden = false;
});
element<HTMLButtonElement>(form, 'button[type="submit"]').disabled = false;
