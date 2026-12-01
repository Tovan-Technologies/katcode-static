export function setPageLoading(loader: HTMLElement, loading: boolean): void {
    loader.classList.toggle("kc-done", !loading);
    loader.setAttribute("aria-hidden", String(!loading));
}
