(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    type Theme = "dark" | "light";
    type Listener = (theme: Theme) => void;
    const listeners = new Set<Listener>();
    const getTheme = (): Theme => (query.matches ? "dark" : "light");
    const apply = () => {
        const theme = getTheme();
        document.documentElement.setAttribute("data-theme", theme);
        for (const notify of [...listeners]) notify(theme);
    };
    const state = window as Window & {
        KATCODEPublicTheme?: {
            getTheme: () => Theme;
            subscribe: (notify: Listener) => () => boolean;
        };
    };
    state.KATCODEPublicTheme = {
        getTheme,
        subscribe(notify: Listener) {
            listeners.add(notify);
            return () => listeners.delete(notify);
        }
    };
    apply();
    if (query.addEventListener) query.addEventListener("change", apply);
    else query.addListener(apply);
})();
