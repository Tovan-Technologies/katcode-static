function openHash(): void {
    let id: string;
    try {
        id = decodeURIComponent(location.hash.slice(1));
    } catch {
        return;
    }
    const target = document.getElementById(id);
    if (!(target instanceof HTMLDetailsElement) || !target.matches(".category-list details")) {
        return;
    }
    const category = target.closest<HTMLDetailsElement>(".category");
    if (category) category.open = true;
    target.open = true;
    requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
}
openHash();
window.addEventListener("hashchange", openHash);

export {};
