export function revealPending(
    targets: Iterable<HTMLElement>,
    threshold: number,
    shouldHide: (target: HTMLElement) => boolean = () => true
): void {
    if (
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !("IntersectionObserver" in window)
    ) {
        return;
    }
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.classList.remove("pending");
                    observer.unobserve(entry.target);
                }
            }
        },
        { threshold }
    );
    for (const target of targets) {
        if (shouldHide(target)) target.classList.add("pending");
        observer.observe(target);
    }
}
