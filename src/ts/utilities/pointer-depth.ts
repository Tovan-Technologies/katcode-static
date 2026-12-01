export function enablePointerDepth(scene: HTMLElement): void {
    const visual = scene.querySelector<HTMLElement>(".nf-visual, .mt-visual");
    if (
        !visual ||
        !matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches
    ) {
        return;
    }
    visual.addEventListener("pointermove", (event) => {
        const rect = visual.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        scene.style.setProperty("--depth-rx", `${3 - y * 7}deg`);
        scene.style.setProperty("--depth-ry", `${-7 + x * 12}deg`);
    });
    visual.addEventListener("pointerleave", () => {
        scene.style.removeProperty("--depth-rx");
        scene.style.removeProperty("--depth-ry");
    });
}
