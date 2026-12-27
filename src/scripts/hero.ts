// The ASCII animation on the home page. Each scene draws one frame of text
// into the <pre class="hero-screen">: sparse circular rulers measuring every
// distance, a spinning torus, the Lorenz attractor, a rotating tesseract, and a
// drifting Julia set. Each scene's clock restarts when it is shown.

type Grid = { cols: number; rows: number; aspect: number };
type Scene = {
    id: string;
    name: string;
    formula: string;
    /** Text of one frame, or HTML when `html` is set. */
    frame(t: number, g: Grid): string;
    html?: boolean;
    /** The clock time of a good still frame, shown when motion is reduced. */
    still?: number;
};

const hero = document.querySelector<HTMLElement>(".hero");
const screen = hero?.querySelector<HTMLElement>(".hero-screen");

/** A canvas of braille cells: each character is a 2×4 grid of dots. */
class Dots {
    w: number;
    h: number;
    bits: Uint8Array;
    constructor(
        public cols: number,
        public rows: number,
    ) {
        this.w = cols * 2;
        this.h = rows * 4;
        this.bits = new Uint8Array(cols * rows);
    }
    set(x: number, y: number) {
        x = Math.round(x);
        y = Math.round(y);
        if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
        const dx = x & 1;
        const dy = y & 3;
        const bit = dy === 3 ? (dx ? 0x80 : 0x40) : 1 << (dy + dx * 3);
        this.bits[(y >> 2) * this.cols + (x >> 1)] |= bit;
    }
    line(x0: number, y0: number, x1: number, y1: number) {
        const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
        for (let i = 0; i <= n; i++) this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
    }
    toString() {
        let out = "";
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const b = this.bits[r * this.cols + c];
                out += b ? String.fromCharCode(0x2800 + b) : " ";
            }
            out += "\n";
        }
        return out;
    }
}

/** Characters with a color class, rendered as HTML spans. */
class Cells {
    ch: string[];
    cls: string[];
    constructor(
        public cols: number,
        public rows: number,
    ) {
        this.ch = new Array(cols * rows).fill(" ");
        this.cls = new Array(cols * rows).fill("");
    }
    /** Copies the non-blank cells of a braille canvas, offset by `col` columns. */
    dots(d: Dots, col: number, cls: string) {
        for (let r = 0; r < d.rows && r < this.rows; r++)
            for (let c = 0; c < d.cols; c++) {
                const b = d.bits[r * d.cols + c];
                const i = r * this.cols + c + col;
                if (!b || c + col < 0 || c + col >= this.cols) continue;
                const old = this.ch[i].charCodeAt(0);
                const merged = old >= 0x2800 && old <= 0x28ff ? (old - 0x2800) | b : b;
                this.ch[i] = String.fromCharCode(0x2800 + merged);
                this.cls[i] = cls || this.cls[i];
            }
    }
    text(r: number, c: number, s: string, cls = "") {
        if (r < 0 || r >= this.rows) return;
        [...s].forEach((ch, k) => {
            if (c + k < 0 || c + k >= this.cols) return;
            this.ch[r * this.cols + c + k] = ch;
            this.cls[r * this.cols + c + k] = cls;
        });
    }
    html() {
        let out = "";
        for (let r = 0; r < this.rows; r++) {
            let run = "";
            let cls = "";
            const flush = () => {
                if (run) out += cls ? `<span class="${cls}">${run}</span>` : run;
                run = "";
            };
            for (let c = 0; c < this.cols; c++) {
                const i = r * this.cols + c;
                if (this.cls[i] !== cls) {
                    flush();
                    cls = this.cls[i];
                }
                const ch = this.ch[i];
                run += ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === "&" ? "&amp;" : ch;
            }
            flush();
            out += "\n";
        }
        return out;
    }
}

// Minimal complete circular rulers: every distance 1..L-1 is the length of a run of
// consecutive segments. Each has the fewest segments possible for its length L.
const RULERS = [
    [1, 2, 4],
    [1, 2, 6, 4],
    [1, 3, 10, 2, 5],
    [1, 2, 5, 4, 6, 13],
    [1, 2, 10, 19, 4, 7, 9, 5],
].map((segs) => {
    const L = segs.reduce((a, b) => a + b, 0);
    const marks = segs.map((_, i) => segs.slice(0, i).reduce((a, b) => a + b, 0));
    // for each distance, the first run of segments that measures it: [first segment, count]
    const runs: [number, number][] = [];
    for (let d = 1; d < L; d++) {
        search: for (let i = 0; i < segs.length; i++)
            for (let n = 1, sum = 0; n < segs.length; n++) {
                sum += segs[(i + n - 1) % segs.length];
                if (sum === d) {
                    runs[d] = [i, n];
                    break search;
                }
                if (sum > d) break;
            }
    }
    const step = Math.min(0.6, Math.max(0.12, 4.5 / (L - 1)));
    return { segs, L, marks, runs, step, length: step * (L - 1) + 3 };
});
const RULER_CYCLE = RULERS.reduce((a, r) => a + r.length, 0);

const rulers: Scene = {
    id: "rulers",
    name: "sparse circular rulers",
    formula: "every distance 1..L−1 is a run of segments",
    html: true,
    still: RULERS[0].length + RULERS[1].length - 1,
    frame(t, { cols, rows, aspect }) {
        // which ruler, and how far through measuring it
        let local = t % RULER_CYCLE;
        let ru = RULERS[0];
        for (ru of RULERS) {
            if (local < ru.length) break;
            local -= ru.length;
        }
        const { segs, L, marks, runs, step } = ru;
        const done = Math.min(L - 1, Math.floor(local / step)); // distances fully measured
        const complete = local >= step * (L - 1);
        const d = done + 1; // the distance being measured now
        const grow = Math.min(1, ((local / step) % 1) / 0.6);

        // dial size: fit the height, and leave room for the side panel when there is one
        const PANEL = 27;
        const pa = aspect / 2; // height of a braille dot relative to its width
        let R = Math.floor(((rows * 4 - 3) * pa) / 2);
        const panel = cols >= 2 * 8 + PANEL;
        if (panel) R = Math.min(R, cols - PANEL - 3);
        else R = Math.min(R, cols - 3);
        const dialCols = R + 3;
        const left = panel ? Math.max(0, Math.floor((cols - dialCols - PANEL) / 2)) : Math.floor((cols - dialCols) / 2);

        const base = new Dots(dialCols, rows);
        const hl = new Dots(dialCols, rows);
        const cx = R + 2;
        const cy = (rows * 4) / 2;
        const rot = t * 0.06;
        const at = (u: number, r: number): [number, number] => {
            const a = -Math.PI / 2 + (2 * Math.PI * u) / L + rot;
            return [cx + r * Math.cos(a), cy + (r * Math.sin(a)) / pa];
        };
        const arc = (dots: Dots, from: number, len: number, r: number) => {
            const n = Math.max(8, Math.ceil(len * R * 0.5));
            for (let k = 0; k <= n; k++) dots.set(...at(from + (len * k) / n, r));
        };
        const tick = (dots: Dots, u: number, r0: number, r1: number) => dots.line(...at(u, r0), ...at(u, r1));

        arc(base, 0, L, R);
        if (L <= 31) for (let u = 0; u < L; u++) base.set(...at(u, R - 3));
        for (const m of marks) tick(base, m, R - 6, R + 1);

        const cells = new Cells(cols, rows);
        if (complete) {
            for (const m of marks) tick(hl, m, R - 6, R + 1);
        } else {
            const [i, n] = runs[d];
            const from = marks[i];
            arc(hl, from, d * grow, R);
            arc(hl, from, d * grow, R - 1);
            tick(hl, from, R - 6, R + 1);
            if (grow >= 1) tick(hl, marks[(i + n) % segs.length], R - 6, R + 1);
        }
        cells.dots(base, left, "");
        cells.dots(hl, left, "hl");

        // side panel
        const pc = panel ? left + dialCols + 2 : 0;
        const top = panel ? Math.max(0, Math.floor((rows - 9) / 2)) : 0;
        const line = (k: number, s: string, cls = "tx") => cells.text(top + k, pc, s.slice(0, panel ? PANEL : cols), cls);
        if (!panel) {
            line(0, `L=${L}  k=${segs.length}  ${complete ? "✓ complete" : `d=${d}`}`, "dm");
            return cells.html();
        }
        line(0, `length    L = ${L}`);
        line(1, `segments  k = ${segs.length}`, "dm");
        const segText = `[${segs.join(", ")}]`;
        line(2, segText.length <= PANEL ? segText : segText.slice(0, PANEL - 1) + "…", "dm");
        if (complete) {
            line(4, `✓ all ${L - 1} distances`, "hl");
            line(5, `✓ minimal: k = ${segs.length} is the`, "hl");
            line(6, `  fewest for L = ${L}`, "hl");
        } else {
            const [i, n] = runs[d];
            const parts = Array.from({ length: n }, (_, k) => segs[(i + k) % segs.length]);
            const sum = parts.join("+");
            line(4, `measure   d = ${d}`);
            line(5, `  = ${sum.length <= PANEL - 4 ? sum : `${marks[(i + n) % segs.length] || L} − ${marks[i]}`}`, "hl");
        }
        const bar = PANEL - 8;
        const filled = Math.round((bar * (complete ? L - 1 : done)) / (L - 1));
        line(8, "▮".repeat(filled) + "▯".repeat(bar - filled), "hl");
        cells.text(top + 8, pc + bar + 1, `${complete ? L - 1 : done}/${L - 1}`, "dm");
        return cells.html();
    },
};

const RAMP = " .,-~:;=!*#$@";

const torus: Scene = {
    id: "torus",
    name: "torus",
    formula: "((R + r cos θ) cos φ, (R + r cos θ) sin φ, r sin θ)",
    frame(t, { cols, rows, aspect }) {
        const A = t * 0.8;
        const B = t * 0.45;
        const [cA, sA, cB, sB] = [Math.cos(A), Math.sin(A), Math.cos(B), Math.sin(B)];
        const R1 = 1;
        const R2 = 2;
        const K2 = 5;
        const K1 = (Math.min(cols, rows * aspect) * K2 * 3) / (8 * (R1 + R2));
        const n = cols * rows;
        const z = new Float32Array(n);
        const out = new Array<string>(n).fill(" ");
        for (let th = 0; th < 6.283; th += 0.07) {
            const ct = Math.cos(th);
            const st = Math.sin(th);
            for (let ph = 0; ph < 6.283; ph += 0.02) {
                const cp = Math.cos(ph);
                const sp = Math.sin(ph);
                const cx = R2 + R1 * ct;
                const cy = R1 * st;
                const x = cx * (cB * cp + sA * sB * sp) - cy * cA * sB;
                const y = cx * (sB * cp - sA * cB * sp) + cy * cA * cB;
                const ooz = 1 / (K2 + cA * cx * sp + cy * sA);
                const px = Math.floor(cols / 2 + K1 * ooz * x);
                const py = Math.floor(rows / 2 - (K1 * ooz * y) / aspect);
                if (px < 0 || py < 0 || px >= cols || py >= rows) continue;
                const L = cp * ct * sB - cA * ct * sp - sA * st + cB * (cA * st - ct * sA * sp);
                const i = py * cols + px;
                if (ooz > z[i]) {
                    z[i] = ooz;
                    out[i] = RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(L * 8) + 1))];
                }
            }
        }
        let s = "";
        for (let r = 0; r < rows; r++) s += out.slice(r * cols, (r + 1) * cols).join("") + "\n";
        return s;
    },
};

const trail: [number, number, number][] = [];
let lz = [0.1, 0, 0];
/** Advances the Lorenz system n steps, recording every point once `record` is set. */
function lorenzSteps(n: number, record = true) {
    const [s, r, b, dt] = [10, 28, 8 / 3, 0.006];
    for (let i = 0; i < n; i++) {
        const [x, y, z] = lz;
        lz = [x + s * (y - x) * dt, y + (x * (r - z) - y) * dt, z + (x * y - b * z) * dt];
        if (record) trail.push(lz as [number, number, number]);
    }
    if (trail.length > 3000) trail.splice(0, trail.length - 3000);
}
lorenzSteps(1000, false); // skip the transient so it starts on the attractor
lorenzSteps(1500);
const lorenz: Scene = {
    id: "lorenz",
    name: "lorenz attractor",
    formula: "ẋ = σ(y − x)   ẏ = x(ρ − z) − y   ż = xy − βz",
    frame(t, { cols, rows, aspect }) {
        lorenzSteps(6);
        const d = new Dots(cols, rows);
        const pa = aspect / 2; // height of a dot relative to its width
        const u = Math.min(d.w / 56, (d.h * pa) / 54);
        const a = t * 0.25;
        const [ca, sa] = [Math.cos(a), Math.sin(a)];
        let prev: [number, number] | null = null;
        for (const [x, y, z] of trail) {
            const p: [number, number] = [d.w / 2 + u * (x * ca - y * sa), d.h / 2 - (u * (z - 24)) / pa];
            if (prev) d.line(prev[0], prev[1], p[0], p[1]);
            prev = p;
        }
        return d.toString();
    },
};

const tesseract: Scene = {
    id: "tesseract",
    name: "tesseract",
    formula: "{−1, 1}⁴  rotating in the xw and yz planes",
    frame(t, { cols, rows, aspect }) {
        const d = new Dots(cols, rows);
        const pa = aspect / 2;
        const u = Math.min(d.w, d.h * pa) * 0.85;
        const [a, b, c] = [t * 0.5, t * 0.3, 0.45];
        const pts: [number, number][] = [];
        for (let i = 0; i < 16; i++) {
            let [x, y, z, w] = [0, 1, 2, 3].map((k) => (i >> k) & 1 ? 1 : -1);
            [x, w] = [x * Math.cos(a) - w * Math.sin(a), x * Math.sin(a) + w * Math.cos(a)];
            [y, z] = [y * Math.cos(b) - z * Math.sin(b), y * Math.sin(b) + z * Math.cos(b)];
            [x, z] = [x * Math.cos(c) - z * Math.sin(c), x * Math.sin(c) + z * Math.cos(c)];
            const f4 = 1 / (3 - w);
            [x, y, z] = [x * f4, y * f4, z * f4];
            const f3 = 1.6 / (3 - z);
            pts.push([d.w / 2 + u * x * f3, d.h / 2 - (u * y * f3) / pa]);
        }
        for (let i = 0; i < 16; i++)
            for (let k = 0; k < 4; k++) {
                const j = i ^ (1 << k);
                if (j > i) d.line(pts[i][0], pts[i][1], pts[j][0], pts[j][1]);
            }
        return d.toString();
    },
};

const JRAMP = " .:-=+*%#@";
const julia: Scene = {
    id: "julia",
    name: "julia set",
    formula: "zₙ₊₁ = zₙ² + c,   c = 0.7885 e^(iθ)",
    frame(t, { cols, rows, aspect }) {
        const th = t * 0.18;
        const [cr, ci] = [0.7885 * Math.cos(th), 0.7885 * Math.sin(th)];
        const sx = Math.max(3.4 / cols, 2.3 / (rows * aspect));
        const max = 48;
        let s = "";
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                let x = (c - cols / 2) * sx;
                let y = (r - rows / 2) * sx * aspect;
                let n = 0;
                while (n < max && x * x + y * y < 4) {
                    [x, y] = [x * x - y * y + cr, 2 * x * y + ci];
                    n++;
                }
                s += n === max ? "@" : JRAMP[Math.max(0, Math.min(JRAMP.length - 1, Math.floor(((n - 1) / 16) * JRAMP.length)))];
            }
            s += "\n";
        }
        return s;
    },
};

const scenes = [rulers, torus, lorenz, tesseract, julia];

if (hero && screen) {
    const nameEl = hero.querySelector<HTMLElement>(".scene-name")!;
    const formulaEl = hero.querySelector<HTMLElement>(".scene-formula")!;
    const countEl = hero.querySelector<HTMLElement>(".scene-count")!;
    const pauseEl = hero.querySelector<HTMLElement>(".scene-pause")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let idx = 0;
    let t = 0;
    let paused = still;
    let visible = true;
    let last = 0;
    let grid: Grid = { cols: 0, rows: 0, aspect: 2 };

    const measure = () => {
        const probe = document.createElement("span");
        probe.textContent = "M".repeat(20);
        probe.style.position = "absolute";
        probe.style.visibility = "hidden";
        screen.append(probe);
        const cw = probe.getBoundingClientRect().width / 20;
        probe.remove();
        const lh = parseFloat(getComputedStyle(screen).lineHeight);
        grid = {
            cols: Math.max(10, Math.floor(screen.clientWidth / cw)),
            rows: Math.max(6, Math.round(screen.clientHeight / lh)),
            aspect: lh / cw,
        };
    };

    const draw = () => {
        const s = scenes[idx];
        const out = s.frame(t, grid).replace(/\n$/, "");
        if (s.html) screen.innerHTML = out;
        else screen.textContent = out;
    };

    const show = (i: number) => {
        idx = (i + scenes.length) % scenes.length;
        const s = scenes[idx];
        hero.dataset.scene = s.id;
        nameEl.textContent = s.name;
        formulaEl.textContent = s.formula;
        countEl.textContent = `${idx + 1}/${scenes.length}`;
        t = still ? (s.still ?? 4) : 0;
        draw();
    };

    const setPaused = (p: boolean) => {
        paused = p;
        pauseEl.textContent = p ? "play" : "pause";
    };

    const tick = (now: number) => {
        requestAnimationFrame(tick);
        if (paused || !visible || document.hidden) {
            last = now;
            return;
        }
        if (now - last < 33) return;
        t += Math.min(now - last, 100) / 1000;
        last = now;
        draw();
    };

    hero.querySelector(".scene-next")!.addEventListener("click", () => show(idx + 1));
    pauseEl.closest("button")!.addEventListener("click", () => setPaused(!paused));
    screen.addEventListener("click", () => show(idx + 1));
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(screen);
    new ResizeObserver(() => {
        measure();
        draw();
    }).observe(screen);

    measure();
    setPaused(paused);
    show(0);
    requestAnimationFrame(tick);
}
