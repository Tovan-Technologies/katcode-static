function pillarShowcase(): void {
    const root = document.querySelector<HTMLElement>(".pillar-showcase");
    if (!root) return;
    const stage = root.querySelector<HTMLElement>(".pillar-stage");
    const cards = [...root.querySelectorAll<HTMLElement>(".pillar-card")];
    const buttons = [...root.querySelectorAll<HTMLButtonElement>(".pillar-select")];
    const pause = root.querySelector<HTMLButtonElement>(".pillar-pause");
    if (!stage || !pause || !cards.length || cards.length !== buttons.length) return;
    const pauseButton = pause;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const duration = 4800;
    let active = 0;
    let elapsed = 0;
    let last = 0;
    let hover = false;
    let focus = false;
    let visible = false;
    let manual = reduce.matches;
    let exitingTimer: ReturnType<typeof setTimeout> | undefined;

    function syncPause(): void {
        pauseButton.textContent = manual ? "Play" : "Pause";
        pauseButton.setAttribute("aria-pressed", String(manual));
    }
    function select(index: number): void {
        const previous = cards[active];
        const next = cards[index];
        if (!previous || !next) return;
        if (index === active) {
            elapsed = 0;
            return;
        }
        clearTimeout(exitingTimer);
        cards.forEach((card) => card.classList.remove("is-exiting"));
        previous.classList.remove("is-active");
        previous.setAttribute("aria-hidden", "true");
        if (!reduce.matches) {
            previous.classList.add("is-exiting");
            exitingTimer = setTimeout(() => previous.classList.remove("is-exiting"), 650);
        }
        active = index;
        elapsed = 0;
        next.classList.add("is-active");
        next.setAttribute("aria-hidden", "false");
        buttons.forEach((button, number) => {
            button.setAttribute("aria-pressed", String(number === index));
            button.style.setProperty("--progress", "0");
        });
    }
    buttons.forEach((button, index) => button.addEventListener("click", () => select(index)));
    stage.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") hover = true;
    });
    stage.addEventListener("pointerleave", () => {
        hover = false;
    });
    stage.addEventListener("pointercancel", () => {
        hover = false;
    });
    root.addEventListener("focusin", () => {
        focus = true;
    });
    root.addEventListener("focusout", (event) => {
        if (!(event.relatedTarget instanceof Node) || !root.contains(event.relatedTarget))
            focus = false;
    });
    pauseButton.addEventListener("click", () => {
        manual = !manual;
        syncPause();
    });
    reduce.addEventListener("change", (event) => {
        if (event.matches) manual = true;
        syncPause();
    });
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(
            ([entry]) => {
                visible = entry?.isIntersecting ?? false;
            },
            { threshold: 0.25 }
        ).observe(stage);
    }
    function tick(time: number): void {
        const delta = last ? Math.min(time - last, 100) : 0;
        last = time;
        if (visible && !document.hidden && !hover && !focus && !manual) {
            elapsed += delta;
            if (elapsed >= duration) select((active + 1) % cards.length);
        }
        buttons[active]?.style.setProperty("--progress", String(Math.min(1, elapsed / duration)));
        requestAnimationFrame(tick);
    }
    syncPause();
    requestAnimationFrame(tick);
}

function aboutReveal(): void {
    const main = document.querySelector<HTMLElement>("main.about9");
    if (!main || !("IntersectionObserver" in window) || !window.matchMedia) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const groups: [string, number][] = [
        [".a-hero h1, .a-hero p, .a-hero .a-button, .a-hero .a-brand", 105],
        [".a-mission h2, .a-mission p", 95],
        [".a-experience h2, .a-experience .a-tile", 100],
        [".a-method .method-head h2, .a-method .method-head p, .a-method .pillar-showcase", 110],
        [
            ".a-audience .audience-head h2, .a-audience .audience-head p, .a-audience .audience-card",
            95
        ],
        [".a-close h2, .a-close .a-button", 120]
    ];
    const targets = new Set<HTMLElement>();
    const pending = "a-reveal-pending";
    const entering = "a-reveal-enter";
    function finish(target: HTMLElement): void {
        target.classList.remove(pending, entering);
        for (const property of ["--a-reveal-delay", "--a-reveal-duration", "--a-reveal-distance"]) {
            target.style.removeProperty(property);
        }
    }
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue;
                const target = entry.target;
                observer.unobserve(target);
                if (!target.classList.contains(pending)) continue;
                if (reduced.matches) {
                    finish(target);
                    continue;
                }
                target.classList.replace(pending, entering);
                setTimeout(() => finish(target), 1500);
            }
        },
        { threshold: 0.08, rootMargin: "0px 0px -12px 0px" }
    );
    try {
        for (const [selector, step] of groups) {
            const elements = [...main.querySelectorAll<HTMLElement>(selector)];
            elements.forEach((target, index) => {
                if (targets.has(target)) return;
                targets.add(target);
                target.style.setProperty("--a-reveal-delay", `${Math.min(index * step, 280)}ms`);
                if (target.matches(".a-brand, .pillar-showcase")) {
                    target.style.setProperty("--a-reveal-duration", "900ms");
                    target.style.setProperty("--a-reveal-distance", "16px");
                }
                const complete = (event: AnimationEvent): void => {
                    if (event.target === target && event.animationName === "kc-about-first-show")
                        finish(target);
                };
                target.addEventListener("animationend", complete);
                target.addEventListener("animationcancel", complete);
                target.classList.add(pending);
                observer.observe(target);
            });
        }
    } catch {
        observer.disconnect();
        targets.forEach(finish);
        return;
    }
    main.addEventListener("focusin", (event) => {
        if (!(event.target instanceof Node)) return;
        for (const target of targets) {
            if (target.contains(event.target)) {
                observer.unobserve(target);
                finish(target);
            }
        }
    });
    const onMotionChange = (event: MediaQueryListEvent): void => {
        if (!event.matches) return;
        observer.disconnect();
        targets.forEach(finish);
    };
    if (reduced.addEventListener) reduced.addEventListener("change", onMotionChange);
    else if (reduced.addListener) reduced.addListener(onMotionChange);
}

pillarShowcase();
aboutReveal();

export {};
