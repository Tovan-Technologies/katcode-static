(() => {
    const main = document.querySelector(".kc-legal");
    if (!main) return;
    const sections = [...main.querySelectorAll(".article section[data-label]")];
    const list = main.querySelector("#toc-list");
    const button = main.querySelector<HTMLElement>(".toc-mobile");
    if (!list || !button || !sections.length) return;
    const links = [...list.querySelectorAll("a")];
    const active = (index: number) =>
        links.forEach((a, i) =>
            i === index
                ? a.setAttribute("aria-current", "location")
                : a.removeAttribute("aria-current")
        );
    function updateActive() {
        let index = 0;
        sections.forEach((s, i) => {
            if (s.getBoundingClientRect().top <= 155) index = i;
        });
        if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 5)
            index = sections.length - 1;
        active(index);
    }
    let ticking = false;
    window.addEventListener(
        "scroll",
        () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(() => {
                    updateActive();
                    ticking = false;
                });
            }
        },
        { passive: true }
    );
    button.addEventListener("click", () =>
        button.setAttribute(
            "aria-expanded",
            String(button.getAttribute("aria-expanded") !== "true")
        )
    );
    links.forEach((a, i) =>
        a.addEventListener("click", () => {
            active(i);
            if (matchMedia("(max-width:620px)").matches) {
                button.setAttribute("aria-expanded", "false");
                button.focus({ preventScroll: true });
            }
        })
    );
    window.addEventListener("hashchange", updateActive);
    window.addEventListener("load", updateActive);
    updateActive();
})();
