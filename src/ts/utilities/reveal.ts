export function revealOnce(elements: Iterable<HTMLElement>, revealClass: string): () => void {
    const targets = new Set(elements);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reveal = (element: HTMLElement): void => {
        element.classList.add(revealClass);
        targets.delete(element);
    };
    const revealAll = (): void => {
        for (const element of targets) reveal(element);
    };
    if (motion.matches || typeof IntersectionObserver === "undefined") {
        revealAll();
        return () => {};
    }
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting && entry.target instanceof HTMLElement) {
                    reveal(entry.target);
                    observer.unobserve(entry.target);
                }
            }
            if (!targets.size) dispose();
        },
        { threshold: 0 }
    );
    const onMotionChange = (): void => {
        if (motion.matches) dispose();
    };
    function dispose(): void {
        observer.disconnect();
        motion.removeEventListener("change", onMotionChange);
        revealAll();
    }
    for (const element of targets) observer.observe(element);
    motion.addEventListener("change", onMotionChange);
    return dispose;
}
