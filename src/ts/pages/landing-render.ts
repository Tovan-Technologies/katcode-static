import type { LandingState } from "./landing-state.js";
import { presentation } from "./landing-state.js";

const nodes: Element[] = [];
for (const node of document.querySelectorAll<Element>("[data-landing-node]")) {
    nodes[Number(node.getAttribute("data-landing-node"))] = node;
}

function attribute(node: Element, name: string, value: string): void {
    if (node.getAttribute(name) !== value) node.setAttribute(name, value);
}

function text(node: Element, value: string): void {
    if (node.textContent !== value) node.textContent = value;
}

export function renderLanding(state: LandingState): void {
    const values = presentation(state);
    attribute(nodes[1]!, "class", "kc-vh " + String(values["fastCl"]));
    attribute(
        nodes[2]!,
        "style",
        "position: absolute; inset: 0; z-index: 1; opacity: " +
            String(values["heroO"]) +
            "; filter: blur(" +
            String(values["heroB"]) +
            "px); transform: scale(" +
            String(values["heroS"]) +
            "); transition: opacity 0.7s cubic-bezier(0.4,0,0.2,1), transform 0.9s cubic-bezier(0.4,0,0.2,1), filter 0.7s cubic-bezier(0.4,0,0.2,1), visibility 0s linear " +
            String(values["heroVD"]) +
            "; visibility: " +
            String(values["heroV"]) +
            "; "
    );
    attribute(
        nodes[3]!,
        "style",
        "position: absolute; left: 3.5%; top: 70.0%; width: 120px; height: 120px; transform: translate3d(" +
            String(values["sx0"]) +
            "px, " +
            String(values["sy0"]) +
            "px, 0); filter: blur(0.0px); opacity: 1; pointer-events: none"
    );
    attribute(
        nodes[4]!,
        "style",
        "position: absolute; left: 18%; right: 18%; bottom: -18%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgba(30,28,70,0.24), rgba(30,28,70,0)); transform: scale(" +
            String(values["sh_start"]) +
            "); transition: transform 0.5s"
    );
    attribute(
        nodes[5]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_start"]) +
            "; filter: " +
            String(values["f_start"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.45s, filter 0.5s 0.45s"
    );
    attribute(
        nodes[6]!,
        "style",
        "position: absolute; left: 47.0%; top: 13.0%; width: 70px; height: 70px; transform: translate3d(" +
            String(values["sx1"]) +
            "px, " +
            String(values["sy1"]) +
            "px, 0); filter: blur(2.5px); opacity: 0.75; pointer-events: none"
    );
    attribute(
        nodes[7]!,
        "style",
        "position: absolute; left: 18%; right: 18%; bottom: -18%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgba(30,28,70,0.24), rgba(30,28,70,0)); transform: scale(" +
            String(values["sh_process"]) +
            "); transition: transform 0.5s"
    );
    attribute(
        nodes[8]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_process"]) +
            "; filter: " +
            String(values["f_process"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.45s, filter 0.5s 0.45s"
    );
    attribute(
        nodes[9]!,
        "style",
        "position: absolute; left: 89.0%; top: 15.0%; width: 104px; height: 104px; transform: translate3d(" +
            String(values["sx2"]) +
            "px, " +
            String(values["sy2"]) +
            "px, 0); filter: blur(0.0px); opacity: 1; pointer-events: none"
    );
    attribute(
        nodes[10]!,
        "style",
        "position: absolute; left: 18%; right: 18%; bottom: -18%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgba(30,28,70,0.24), rgba(30,28,70,0)); transform: scale(" +
            String(values["sh_decision"]) +
            "); transition: transform 0.5s"
    );
    attribute(
        nodes[11]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_decision"]) +
            "; filter: " +
            String(values["f_decision"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.45s, filter 0.5s 0.45s"
    );
    attribute(
        nodes[12]!,
        "style",
        "position: absolute; left: 50.0%; top: 80.0%; width: 112px; height: 112px; transform: translate3d(" +
            String(values["sx3"]) +
            "px, " +
            String(values["sy3"]) +
            "px, 0); filter: blur(0.0px); opacity: 1; pointer-events: none"
    );
    attribute(
        nodes[13]!,
        "style",
        "position: absolute; left: 18%; right: 18%; bottom: -18%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgba(30,28,70,0.24), rgba(30,28,70,0)); transform: scale(" +
            String(values["sh_end"]) +
            "); transition: transform 0.5s"
    );
    attribute(
        nodes[14]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_end"]) +
            "; filter: " +
            String(values["f_end"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.45s, filter 0.5s 0.45s"
    );
    attribute(
        nodes[15]!,
        "style",
        "position: absolute; left: 25.0%; top: 82.0%; width: 76px; height: 76px; transform: translate3d(" +
            String(values["sx4"]) +
            "px, " +
            String(values["sy4"]) +
            "px, 0); filter: blur(2.5px); opacity: 0.75; pointer-events: none"
    );
    attribute(
        nodes[16]!,
        "style",
        "position: absolute; left: 18%; right: 18%; bottom: -18%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgba(30,28,70,0.24), rgba(30,28,70,0)); transform: scale(" +
            String(values["sh_decision"]) +
            "); transition: transform 0.5s"
    );
    attribute(
        nodes[17]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_decision"]) +
            "; filter: " +
            String(values["f_decision"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.45s, filter 0.5s 0.45s"
    );
    attribute(
        nodes[18]!,
        "style",
        "position: absolute; left: 93.0%; top: 66.0%; width: 120px; height: 120px; transform: translate3d(" +
            String(values["sx5"]) +
            "px, " +
            String(values["sy5"]) +
            "px, 0); filter: blur(0.0px); opacity: 1; pointer-events: none"
    );
    attribute(
        nodes[19]!,
        "style",
        "position: absolute; left: 18%; right: 18%; bottom: -18%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgba(30,28,70,0.24), rgba(30,28,70,0)); transform: scale(" +
            String(values["sh_process"]) +
            "); transition: transform 0.5s"
    );
    attribute(
        nodes[20]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_process"]) +
            "; filter: " +
            String(values["f_process"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.45s, filter 0.5s 0.45s"
    );
    attribute(
        nodes[21]!,
        "style",
        "position: absolute; left: 66.0%; top: 9.0%; width: 56px; height: 56px; transform: translate3d(" +
            String(values["sx6"]) +
            "px, " +
            String(values["sy6"]) +
            "px, 0); filter: blur(3.5px); opacity: 0.65; pointer-events: none"
    );
    attribute(
        nodes[22]!,
        "style",
        "position: absolute; left: 18%; right: 18%; bottom: -18%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgba(30,28,70,0.24), rgba(30,28,70,0)); transform: scale(" +
            String(values["sh_end"]) +
            "); transition: transform 0.5s"
    );
    attribute(
        nodes[23]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_end"]) +
            "; filter: " +
            String(values["f_end"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.45s, filter 0.5s 0.45s"
    );
    attribute(
        nodes[24]!,
        "style",
        "position: absolute; left: 19.0%; top: 15.0%; width: 60px; height: 60px; transform: translate3d(" +
            String(values["sx7"]) +
            "px, " +
            String(values["sy7"]) +
            "px, 0); filter: blur(3.0px); opacity: 0.7; pointer-events: none"
    );
    attribute(
        nodes[25]!,
        "style",
        "position: absolute; left: 18%; right: 18%; bottom: -18%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgba(30,28,70,0.24), rgba(30,28,70,0)); transform: scale(" +
            String(values["sh_start"]) +
            "); transition: transform 0.5s"
    );
    attribute(
        nodes[26]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_start"]) +
            "; filter: " +
            String(values["f_start"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.45s, filter 0.5s 0.45s"
    );
    attribute(
        nodes[27]!,
        "style",
        "position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: " +
            String(values["heroO"]) +
            "; filter: blur(" +
            String(values["heroB"]) +
            "px); transform: scale(" +
            String(values["heroS"]) +
            "); transition: opacity 0.7s cubic-bezier(0.4,0,0.2,1), transform 0.9s cubic-bezier(0.4,0,0.2,1), filter 0.7s cubic-bezier(0.4,0,0.2,1), visibility 0s linear " +
            String(values["heroVD"]) +
            "; visibility: " +
            String(values["heroV"]) +
            "; "
    );
    attribute(
        nodes[28]!,
        "style",
        "position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 0 3px " +
            String(values["shotC"]) +
            ")"
    );
    attribute(nodes[29]!, "x1", String(values["sx1_1"]));
    attribute(nodes[29]!, "y1", String(values["sy1_1"]));
    attribute(nodes[29]!, "x2", String(values["sx2_1"]));
    attribute(nodes[29]!, "y2", String(values["sy2_1"]));
    attribute(nodes[30]!, "stop-color", String(values["shotA"]));
    attribute(nodes[31]!, "stop-color", String(values["shotC"]));
    attribute(nodes[32]!, "d", String(values["shotD1"]));
    attribute(nodes[32]!, "style", "animation-name: " + String(values["shotAn"]));
    attribute(
        nodes[33]!,
        "style",
        "opacity: " +
            String(values["heroO"]) +
            "; filter: blur(" +
            String(values["heroB"]) +
            "px); transform: translateX(" +
            String(values["heroXL"]) +
            ") scale(" +
            String(values["heroS"]) +
            "); transition: opacity 0.7s cubic-bezier(0.4,0,0.2,1), transform 0.9s cubic-bezier(0.4,0,0.2,1), filter 0.7s cubic-bezier(0.4,0,0.2,1), visibility 0s linear " +
            String(values["heroVD"]) +
            "; visibility: " +
            String(values["heroV"]) +
            "; position: relative; width: 110px; height: 432px; flex: 0 0 110px"
    );
    attribute(nodes[34]!, "d", String(values["pd1"]));
    attribute(nodes[34]!, "stroke", String(values["shotC"]));
    attribute(nodes[34]!, "style", "animation-name: " + String(values["shotAn"]));
    attribute(nodes[35]!, "fill", String(values["nf_start"]));
    attribute(nodes[35]!, "stroke", String(values["ns_start"]));
    attribute(nodes[35]!, "stroke-width", String(values["nw_start"]));
    attribute(nodes[36]!, "fill", String(values["ns_start"]));
    attribute(nodes[37]!, "fill", String(values["nf_process"]));
    attribute(nodes[37]!, "stroke", String(values["ns_process"]));
    attribute(nodes[37]!, "stroke-width", String(values["nw_process"]));
    attribute(nodes[38]!, "fill", String(values["ns_process"]));
    attribute(nodes[39]!, "fill", String(values["nf_decision"]));
    attribute(nodes[39]!, "stroke", String(values["ns_decision"]));
    attribute(nodes[39]!, "stroke-width", String(values["nw_decision"]));
    attribute(nodes[40]!, "fill", String(values["ns_decision"]));
    attribute(nodes[41]!, "fill", String(values["nf_end"]));
    attribute(nodes[41]!, "stroke", String(values["ns_end"]));
    attribute(nodes[41]!, "stroke-width", String(values["nw_end"]));
    attribute(nodes[42]!, "fill", String(values["ns_end"]));
    attribute(nodes[43]!, "aria-pressed", String(values["np_start"]));
    attribute(nodes[44]!, "aria-pressed", String(values["np_process"]));
    attribute(nodes[45]!, "aria-pressed", String(values["np_decision"]));
    attribute(nodes[46]!, "aria-pressed", String(values["np_end"]));
    attribute(
        nodes[47]!,
        "style",
        "opacity: " +
            String(values["heroO"]) +
            "; filter: blur(" +
            String(values["heroB"]) +
            "px); transform: scale(" +
            String(values["heroS"]) +
            "); transition: opacity 0.7s cubic-bezier(0.4,0,0.2,1), transform 0.9s cubic-bezier(0.4,0,0.2,1), filter 0.7s cubic-bezier(0.4,0,0.2,1), visibility 0s linear " +
            String(values["heroVD"]) +
            "; visibility: " +
            String(values["heroV"]) +
            "; flex: 1 1 380px; min-width: 0; display: flex; flex-direction: column; gap: 22px; position: relative; z-index: 2"
    );
    attribute(nodes[48]!, "fill", String(values["nf_start"]));
    attribute(nodes[48]!, "stroke", String(values["ns_start"]));
    attribute(nodes[48]!, "stroke-width", String(values["nw_start"]));
    attribute(nodes[49]!, "fill", String(values["ns_start"]));
    attribute(nodes[50]!, "fill", String(values["nf_process"]));
    attribute(nodes[50]!, "stroke", String(values["ns_process"]));
    attribute(nodes[50]!, "stroke-width", String(values["nw_process"]));
    attribute(nodes[51]!, "fill", String(values["ns_process"]));
    attribute(nodes[52]!, "fill", String(values["nf_decision"]));
    attribute(nodes[52]!, "stroke", String(values["ns_decision"]));
    attribute(nodes[52]!, "stroke-width", String(values["nw_decision"]));
    attribute(nodes[53]!, "fill", String(values["ns_decision"]));
    attribute(nodes[54]!, "fill", String(values["nf_end"]));
    attribute(nodes[54]!, "stroke", String(values["ns_end"]));
    attribute(nodes[54]!, "stroke-width", String(values["nw_end"]));
    attribute(nodes[55]!, "fill", String(values["ns_end"]));
    attribute(
        nodes[56]!,
        "style",
        "opacity: " +
            String(values["heroO"]) +
            "; filter: blur(" +
            String(values["heroB"]) +
            "px); transform: translateX(" +
            String(values["heroXR"]) +
            ") scale(" +
            String(values["heroS"]) +
            "); transition: opacity 0.7s cubic-bezier(0.4,0,0.2,1), transform 0.9s cubic-bezier(0.4,0,0.2,1), filter 0.7s cubic-bezier(0.4,0,0.2,1), visibility 0s linear " +
            String(values["heroVD"]) +
            "; visibility: " +
            String(values["heroV"]) +
            "; flex: 0 0 500px; transform-origin: 70% 40%"
    );
    attribute(
        nodes[57]!,
        "style",
        "position: relative; width: 500px; flex: 0 0 500px; perspective: 1400px; transform: translate3d(" +
            String(values["lx"]) +
            "px, " +
            String(values["ly"]) +
            "px, 0)"
    );
    attribute(
        nodes[58]!,
        "style",
        "position: absolute; inset: 0; transform-style: preserve-3d; transform: rotateX(" +
            String(values["wa"]) +
            "deg); transition: transform 0.75s cubic-bezier(0.2,0.8,0.2,1)"
    );
    attribute(
        nodes[59]!,
        "style",
        "position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; backface-visibility: hidden; -webkit-backface-visibility: hidden; transform: rotateX(0deg) translateZ(34px); opacity: " +
            String(values["wo0"]) +
            "; transition: opacity 0.55s ease; font-size: 30px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink)"
    );
    attribute(
        nodes[60]!,
        "style",
        "position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; backface-visibility: hidden; -webkit-backface-visibility: hidden; transform: rotateX(-72deg) translateZ(34px); opacity: " +
            String(values["wo1"]) +
            "; transition: opacity 0.55s ease; font-size: 30px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink)"
    );
    attribute(
        nodes[61]!,
        "style",
        "position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; backface-visibility: hidden; -webkit-backface-visibility: hidden; transform: rotateX(-144deg) translateZ(34px); opacity: " +
            String(values["wo2"]) +
            "; transition: opacity 0.55s ease; font-size: 30px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink)"
    );
    attribute(
        nodes[62]!,
        "style",
        "position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; backface-visibility: hidden; -webkit-backface-visibility: hidden; transform: rotateX(-216deg) translateZ(34px); opacity: " +
            String(values["wo3"]) +
            "; transition: opacity 0.55s ease; font-size: 30px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink)"
    );
    attribute(
        nodes[63]!,
        "style",
        "position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; backface-visibility: hidden; -webkit-backface-visibility: hidden; transform: rotateX(-288deg) translateZ(34px); opacity: " +
            String(values["wo4"]) +
            "; transition: opacity 0.55s ease; font-size: 30px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink)"
    );
    attribute(
        nodes[64]!,
        "style",
        "position: absolute; inset: 0; background: #1E1E1E; transform: translateX(" +
            String(values["x"]) +
            ") rotateY(" +
            String(values["ry"]) +
            "); opacity: " +
            String(values["o"]) +
            "; transition: " +
            String(values["tr"])
    );
    text(nodes[65]!, String(values["file"]));
    attribute(
        nodes[66]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_start"]) +
            "; background: " +
            String(values["bg_start"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[67]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[68]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[69]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[70]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_decision"]) +
            "; background: " +
            String(values["bg_decision"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[71]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_decision"]) +
            "; background: " +
            String(values["bg_decision"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[72]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_end"]) +
            "; background: " +
            String(values["bg_end"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[73]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_start"]) +
            "; background: " +
            String(values["bg_start"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[74]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[75]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[76]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_decision"]) +
            "; background: " +
            String(values["bg_decision"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[77]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_end"]) +
            "; background: " +
            String(values["bg_end"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[78]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_start"]) +
            "; background: " +
            String(values["bg_start"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[79]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[80]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[81]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_decision"]) +
            "; background: " +
            String(values["bg_decision"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[82]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_end"]) +
            "; background: " +
            String(values["bg_end"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[83]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_start"]) +
            "; background: " +
            String(values["bg_start"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[84]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[85]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[86]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_decision"]) +
            "; background: " +
            String(values["bg_decision"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[87]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_end"]) +
            "; background: " +
            String(values["bg_end"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[88]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_start"]) +
            "; background: " +
            String(values["bg_start"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[89]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[90]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[91]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_process"]) +
            "; background: " +
            String(values["bg_process"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[92]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_decision"]) +
            "; background: " +
            String(values["bg_decision"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[93]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_decision"]) +
            "; background: " +
            String(values["bg_decision"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(
        nodes[94]!,
        "style",
        "display: flex; gap: 16px; padding: 2px 18px 2px 12px; border-left: 2px solid " +
            String(values["mk_end"]) +
            "; background: " +
            String(values["bg_end"]) +
            "; white-space: pre; transition: background 0.3s, border-color 0.3s"
    );
    attribute(nodes[95]!, "aria-hidden", String(values["stHidden"]));
    attribute(
        nodes[95]!,
        "style",
        "position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 34px; text-align: center; opacity: " +
            String(values["stO"]) +
            "; pointer-events: none; transition: opacity 0.6s ease " +
            String(values["stD"])
    );
    attribute(
        nodes[96]!,
        "style",
        "position: absolute; left: 21.0%; top: 16.0%; width: 124px; height: 124px; opacity: " +
            String(values["so_start"]) +
            "; transform: translate(" +
            String(values["sx_start"]) +
            "px, " +
            String(values["sy_start"]) +
            "px) scale(" +
            String(values["ss_start"]) +
            ") rotate(-6deg); transition: opacity 0.8s ease " +
            String(values["sd_start"]) +
            ", transform 1.1s cubic-bezier(0.2,0.8,0.2,1) " +
            String(values["sd_start"])
    );
    attribute(
        nodes[97]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_start"]) +
            "; filter: " +
            String(values["f_start"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.2s, filter 0.5s 0.2s"
    );
    attribute(
        nodes[98]!,
        "style",
        "position: absolute; left: 73.0%; top: 12.0%; width: 104px; height: 104px; opacity: " +
            String(values["so_process"]) +
            "; transform: translate(" +
            String(values["sx_process"]) +
            "px, " +
            String(values["sy_process"]) +
            "px) scale(" +
            String(values["ss_process"]) +
            ") rotate(8deg); transition: opacity 0.8s ease " +
            String(values["sd_process"]) +
            ", transform 1.1s cubic-bezier(0.2,0.8,0.2,1) " +
            String(values["sd_process"])
    );
    attribute(
        nodes[99]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_process"]) +
            "; filter: " +
            String(values["f_process"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.2s, filter 0.5s 0.2s"
    );
    attribute(
        nodes[100]!,
        "style",
        "position: absolute; left: 15.0%; top: 66.0%; width: 112px; height: 112px; opacity: " +
            String(values["so_decision"]) +
            "; transform: translate(" +
            String(values["sx_decision"]) +
            "px, " +
            String(values["sy_decision"]) +
            "px) scale(" +
            String(values["ss_decision"]) +
            ") rotate(5deg); transition: opacity 0.8s ease " +
            String(values["sd_decision"]) +
            ", transform 1.1s cubic-bezier(0.2,0.8,0.2,1) " +
            String(values["sd_decision"])
    );
    attribute(
        nodes[101]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_decision"]) +
            "; filter: " +
            String(values["f_decision"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.2s, filter 0.5s 0.2s"
    );
    attribute(
        nodes[102]!,
        "style",
        "position: absolute; left: 77.0%; top: 63.0%; width: 132px; height: 132px; opacity: " +
            String(values["so_end"]) +
            "; transform: translate(" +
            String(values["sx_end"]) +
            "px, " +
            String(values["sy_end"]) +
            "px) scale(" +
            String(values["ss_end"]) +
            ") rotate(-4deg); transition: opacity 0.8s ease " +
            String(values["sd_end"]) +
            ", transform 1.1s cubic-bezier(0.2,0.8,0.2,1) " +
            String(values["sd_end"])
    );
    attribute(
        nodes[103]!,
        "style",
        "display: block; width: 100%; height: 100%; transform: " +
            String(values["s_end"]) +
            "; filter: " +
            String(values["f_end"]) +
            "; transition: transform 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.2s, filter 0.5s 0.2s"
    );
    attribute(
        nodes[104]!,
        "style",
        "margin: 0 0 10px; font-size: clamp(20px, 2vw, 28px); font-weight: 500; letter-spacing: -0.02em; color: var(--muted); opacity: " +
            String(values["l1o"]) +
            "; transform: translateY(" +
            String(values["l1y"]) +
            "px); transition: opacity 0.7s ease " +
            String(values["d1"]) +
            ", transform 0.9s cubic-bezier(0.2,0.8,0.2,1) " +
            String(values["d1"])
    );
    attribute(
        nodes[105]!,
        "style",
        "margin: 0; font-size: clamp(44px, 5.4vw, 86px); font-weight: 700; letter-spacing: -0.05em; line-height: 1; color: var(--ink); opacity: " +
            String(values["l2o"]) +
            "; transform: translateY(" +
            String(values["l2y"]) +
            "px); transition: opacity 0.7s ease " +
            String(values["d2"]) +
            ", transform 0.9s cubic-bezier(0.2,0.8,0.2,1) " +
            String(values["d2"])
    );
    attribute(
        nodes[106]!,
        "style",
        "margin: 0; font-size: clamp(32px, 4.5vw, 68px); font-family: 'Geist Mono', 'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace; font-weight: 600; letter-spacing: -0.06em; line-height: 1.1; color: var(--ink); opacity: " +
            String(values["l3o"]) +
            "; transform: translateY(" +
            String(values["l3y"]) +
            "px); transition: opacity 0.7s ease " +
            String(values["d3"]) +
            ", transform 0.9s cubic-bezier(0.2,0.8,0.2,1) " +
            String(values["d3"])
    );
    attribute(nodes[107]!, "class", "kc-beat " + String(values["cl_learn"]));
    attribute(nodes[107]!, "aria-hidden", String(values["ah_learn"]));
    attribute(nodes[108]!, "class", "kc-beat " + String(values["cl_build"]));
    attribute(nodes[108]!, "aria-hidden", String(values["ah_build"]));
    attribute(nodes[109]!, "class", "kc-beat " + String(values["cl_compete"]));
    attribute(nodes[109]!, "aria-hidden", String(values["ah_compete"]));
    text(nodes[110]!, String(values["clock"]));
    attribute(
        nodes[111]!,
        "style",
        "height: 100%; width: " +
            String(values["clockW"]) +
            "; background: #E6A01A; transition: width 1s linear"
    );
    attribute(nodes[112]!, "class", "kc-rv " + String(values["sv_kccatalog"]));
    attribute(nodes[113]!, "aria-disabled", String(values["crPrevDis"]));
    attribute(nodes[113]!, "style", "opacity: " + String(values["crPrevO"]));
    attribute(nodes[114]!, "aria-disabled", String(values["crNextDis"]));
    attribute(nodes[114]!, "style", "opacity: " + String(values["crNextO"]));
    attribute(nodes[115]!, "style", "opacity: " + String(values["crPrevF"]));
    attribute(nodes[116]!, "style", "opacity: " + String(values["crNextF"]));
    attribute(nodes[117]!, "class", "kc-rv " + String(values["sv_kcprojects"]));
    attribute(nodes[118]!, "class", "kc-rv " + String(values["sv_kchackmini"]));
    attribute(nodes[119]!, "aria-label", String(values["vidLabel"]));
    attribute(nodes[120]!, "style", "opacity: " + String(values["vidPauseO"]));
    attribute(nodes[121]!, "style", "opacity: " + String(values["vidPlayO"]));
    attribute(nodes[122]!, "class", "kc-rv " + String(values["sv_kcfaq"]));
    attribute(nodes[123]!, "class", "kc-rv " + String(values["sv_kccta"]));
    for (const node of document.querySelectorAll<HTMLElement>("[data-language]")) {
        node.hidden = Number(node.dataset.language) !== state.lang;
    }
    for (const node of document.querySelectorAll<HTMLElement>("[data-hero-layer]")) {
        node.inert = state.phase !== "hero";
    }
    for (const node of document.querySelectorAll<HTMLElement>(".kc-beat")) {
        node.inert = node.getAttribute("aria-hidden") === "true";
    }
}
