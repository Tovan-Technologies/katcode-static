export const phases = ["hero", "statement", "learn", "build", "compete"] as const;
export type Phase = (typeof phases)[number];
export const steps = ["start", "process", "decision", "end"] as const;
export type Step = (typeof steps)[number];

export interface LandingState {
    phase: Phase;
    lang: number;
    step: number;
    wheel: number;
    x: string;
    ry: string;
    opacity: number;
    transition: string;
    fast: boolean;
    mx: number;
    my: number;
    from: Step | null;
    to: Step | null;
    shotN: number;
    clock: number;
    seen: Set<string>;
    previous: boolean;
    next: boolean;
    videoPaused: boolean;
}

export function createState(): LandingState {
    return {
        phase: "hero",
        lang: 0,
        step: -1,
        wheel: 0,
        x: "0%",
        ry: "0deg",
        opacity: 1,
        transition: "none",
        fast: false,
        mx: 0,
        my: 0,
        from: null,
        to: null,
        shotN: 0,
        clock: 20538,
        seen: new Set(),
        previous: false,
        next: false,
        videoPaused: false
    };
}

const files = [
    "StudentResult.java",
    "student_result.py",
    "studentResult.js",
    "StudentResult.cs",
    "student_result.cpp"
];
const colors: Record<Step, string> = {
    start: "#1E9E62",
    process: "#2F55D4",
    decision: "#E6A01A",
    end: "#D23B32"
};
const coordinates: Record<Step, [number, number]> = {
    process: [711.8, 146.8],
    decision: [398, 743.2],
    end: [978.4, 105.4],
    start: [303.6, 159]
};
const pulse: Record<Step, string> = {
    process: "M55 62 V108",
    decision: "M55 152 V194",
    end: "M55 270 V370",
    start: "M55 4 V6"
};
const directions: Record<Step, [number, number]> = {
    start: [-1, -1],
    process: [1, -1],
    decision: [-1, 1],
    end: [1, 1]
};

export function presentation(state: LandingState): Record<string, string | number> {
    const off = state.phase !== "hero";
    const statement = state.phase === "statement";
    const active = steps[state.step];
    const values: Record<string, string | number> = {
        file: files[state.lang] ?? files[0]!,
        x: state.x,
        ry: state.ry,
        o: state.opacity,
        tr: state.transition,
        lx: (-state.mx * 8).toFixed(1),
        ly: (-state.my * 8).toFixed(1),
        wa: state.wheel * 72,
        fastCl: state.fast ? "kc-fast" : "",
        heroO: off ? "0" : "1",
        heroS: off ? "0.96" : "1",
        heroB: off ? "8" : "0",
        heroV: off ? "hidden" : "visible",
        heroVD: off ? "0.7s" : "0s",
        heroXL: off ? "-90px" : "0px",
        heroXR: off ? "90px" : "0px",
        stO: statement ? "1" : "0",
        stD: statement ? "0.35s" : "0s",
        stHidden: String(!statement),
        clock: [Math.floor(state.clock / 3600), Math.floor(state.clock / 60) % 60, state.clock % 60]
            .map((value) => String(value).padStart(2, "0"))
            .join(":"),
        clockW: `${((state.clock / 21600) * 100).toFixed(2)}%`,
        shotAn: state.shotN === 0 ? "none" : state.shotN % 2 ? "kcShotA" : "kcShotB",
        shotD1: "M0 0",
        pd1: "M0 0",
        sx1_1: 0,
        sy1_1: 0,
        sx2_1: 1,
        sy2_1: 1,
        shotA: "#FFFFFF",
        shotC: "#FFFFFF",
        crPrevO: state.previous ? "1" : "0.35",
        crNextO: state.next ? "1" : "0.35",
        crPrevDis: String(!state.previous),
        crNextDis: String(!state.next),
        crPrevF: state.previous ? "1" : "0",
        crNextF: state.next ? "1" : "0",
        vidLabel: state.videoPaused ? "Play video" : "Pause video",
        vidPauseO: state.videoPaused ? "0" : "1",
        vidPlayO: state.videoPaused ? "1" : "0"
    };
    files.forEach((_, i) => {
        values[`wo${i}`] = state.wheel % files.length === i ? "1" : "0";
    });
    for (const phase of phases.slice(2)) {
        values[`cl_${phase}`] = state.phase === phase ? "kc-play" : "";
        values[`ah_${phase}`] = String(state.phase !== phase);
    }
    steps.forEach((step, i) => {
        const on = step === active;
        const [dx, dy] = directions[step];
        values[`so_${step}`] = statement ? "1" : "0";
        values[`sx_${step}`] = statement ? "0" : String(dx * 160);
        values[`sy_${step}`] = statement ? "0" : String(dy * 110);
        values[`ss_${step}`] = statement ? "1" : "0.7";
        values[`sd_${step}`] = statement ? `${(0.35 + i * 0.08).toFixed(2)}s` : "0s";
        values[`s_${step}`] = on ? "scale(1.16) translateY(-12px) rotate(-4deg)" : "none";
        values[`f_${step}`] = "none";
        values[`sh_${step}`] = on ? "0.72" : "1";
        values[`nf_${step}`] = on ? `${colors[step]}26` : "var(--kc-hero-node-fill)";
        values[`ns_${step}`] = on ? colors[step] : "var(--kc-hero-node-ink)";
        values[`nw_${step}`] = on ? "2.2" : "1.5";
        values[`np_${step}`] = String(on);
        values[`mk_${step}`] = on ? colors[step] : "transparent";
        values[`bg_${step}`] = on ? `${colors[step]}33` : "transparent";
    });
    for (const n of [1, 2, 3]) {
        values[`l${n}o`] = statement ? "1" : "0";
        values[`l${n}y`] = statement ? "0" : "28";
        values[`d${n}`] = statement ? `${(0.45 + n * 0.22).toFixed(2)}s` : "0s";
    }
    if (state.from && state.to) {
        const [ax, ay] = coordinates[state.from];
        const [bx, by] = coordinates[state.to];
        const mx = (ax + bx) / 2 + (by - ay) * 0.18;
        const my = (ay + by) / 2 - (bx - ax) * 0.18;
        values.shotD1 = `M${ax} ${ay} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${bx} ${by}`;
        values.sx1_1 = ax;
        values.sy1_1 = ay;
        values.sx2_1 = bx;
        values.sy2_1 = by;
        values.pd1 = pulse[state.to];
        values.shotA = colors[state.from];
        values.shotC = colors[state.to];
    }
    [30, 10, 22, 26, 14, 30, 6, 8].forEach((depth, i) => {
        values[`sx${i}`] = (-state.mx * depth).toFixed(1);
        values[`sy${i}`] = (-state.my * depth).toFixed(1);
    });
    for (const id of ["kc-catalog", "kc-projects", "kc-hackmini", "kc-faq", "kc-cta"]) {
        values[`sv_${id.replace("-", "")}`] = state.seen.has(id) ? "kc-seen" : "";
    }
    return values;
}
