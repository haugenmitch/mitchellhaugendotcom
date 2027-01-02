// Keyboard, mouse, and touch controller for the TUI layout in BaseLayout.astro.
//
// Two panes (the file tree and the main pane) each keep a selection cursor over
// their [data-item] links. Keys move the cursor in the focused pane; the mouse
// moves it by hovering. Keys this file doesn't handle go to an element with a
// matching data-hotkey, or are sent to the page as a "tui:key" event. Elements marked
// data-own-keys (such as the 3D graph) keep every key but esc while they have focus;
// esc hands the keys back to the site. Enter and space on a focused button or link
// press that control instead of the selection.

type Pane = "tree" | "main";

const body = document.body;
const panes: Record<Pane, HTMLElement> = {
    tree: document.querySelector('[data-pane="tree"]')!,
    main: document.querySelector('[data-pane="main"]')!,
};
const bodies: Record<Pane, HTMLElement> = {
    tree: panes.tree.querySelector(".pane-body")!,
    main: panes.main.querySelector(".pane-body")!,
};
const help = document.getElementById("help")!;
const filter = document.getElementById("filter") as HTMLInputElement;
const ruler = document.getElementById("ruler")!;
const lists = [...document.querySelectorAll<HTMLElement>("[data-filterable]")];
const mobile = matchMedia("(max-width: 720px)");
const jumps = ["/", "/about/", "/posts/", "/puzzles/", "/tools/"];

let focus: Pane = "main";
const sel: Record<Pane, HTMLElement | null> = { tree: null, main: null };

const store = {
    get(key: string): string | null {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    },
    set(key: string, value: string | null) {
        try {
            value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
        } catch {}
    },
};

const shown = (el: Element) => el.getClientRects().length > 0;
const items = (p: Pane) => [...panes[p].querySelectorAll<HTMLElement>("[data-item]")].filter(shown);

function select(p: Pane, el: HTMLElement | null, scroll = true) {
    sel[p]?.classList.remove("sel");
    sel[p] = el;
    if (el) {
        el.classList.add("sel");
        if (scroll) el.scrollIntoView({ block: "nearest" });
    }
    updateRuler();
}

function setFocus(p: Pane) {
    focus = p;
    panes.tree.classList.toggle("focused", p === "tree");
    panes.main.classList.toggle("focused", p === "main");
    if (!sel[p] || !shown(sel[p]!)) select(p, items(p)[0] ?? null);
    updateRuler();
}

function move(d: number) {
    const list = items(focus);
    if (!list.length) {
        const lh = parseFloat(getComputedStyle(bodies[focus]).lineHeight) || 20;
        bodies[focus].scrollBy(0, d * lh * 3);
        return;
    }
    const i = list.indexOf(sel[focus]!);
    const next = i < 0 ? (d > 0 ? 0 : list.length - 1) : Math.max(0, Math.min(list.length - 1, i + d));
    select(focus, list[next]);
}

function page(d: number) {
    const pb = bodies[focus];
    pb.scrollBy(0, d * pb.clientHeight * 0.85);
    const top = pb.getBoundingClientRect().top;
    const first = items(focus).find((el) => el.getBoundingClientRect().top >= top);
    if (first) select(focus, first, false);
}

function edge(end: boolean) {
    const pb = bodies[focus];
    pb.scrollTop = end ? pb.scrollHeight : 0;
    const list = items(focus);
    if (list.length) select(focus, list[end ? list.length - 1 : 0]);
}

function open(): boolean {
    const el = sel[focus];
    if (!el) return false;
    el.click();
    return true;
}

function up() {
    if (body.dataset.up) location.href = body.dataset.up;
}

/** l / →: unfold a folded folder in the tree, otherwise open the selection. */
function right() {
    const el = sel[focus];
    if (focus === "tree" && el?.hasAttribute("data-dir-link")) {
        const dir = el.closest<HTMLElement>(".dir")!;
        if (!dir.hasAttribute("data-open")) return toggleDir(dir, true);
    }
    open();
}

/** h / ←: in the tree, fold the folder or move to it; otherwise go up a directory. */
function left() {
    const el = sel[focus];
    const dir = focus === "tree" ? el?.closest<HTMLElement>(".dir") : null;
    if (!dir) return up();
    if (!el!.hasAttribute("data-dir-link")) return select("tree", dir.querySelector("[data-dir-link]"));
    if (dir.hasAttribute("data-open")) return toggleDir(dir, false);
    const parent = dir.parentElement!.closest<HTMLElement>(".dir");
    if (parent) return select("tree", parent.querySelector("[data-dir-link]"));
    up();
}

const FOLDED = "tui:folded";
function toggleDir(dir: HTMLElement, open = !dir.hasAttribute("data-open"), save = true) {
    dir.toggleAttribute("data-open", open);
    dir.querySelector(".twisty")!.setAttribute("aria-expanded", String(open));
    if (save) {
        const folded = new Set<string>(JSON.parse(store.get(FOLDED) || "[]"));
        open ? folded.delete(dir.dataset.dir!) : folded.add(dir.dataset.dir!);
        store.set(FOLDED, JSON.stringify([...folded]));
    }
    if (sel.tree && !shown(sel.tree)) select("tree", dir.querySelector("[data-dir-link]"));
    updateRuler();
}

function drawer(open = !body.classList.contains("drawer-open")) {
    body.classList.toggle("drawer-open", open);
    setFocus(open ? "tree" : "main");
}

/** tab: switch panes (on phones the tree is a drawer instead). */
function switchPane() {
    if (mobile.matches) return drawer();
    if (body.classList.contains("tree-hidden")) toggleTree();
    setFocus(focus === "main" ? "tree" : "main");
}

/** t: show or hide the tree. */
function toggleTree() {
    if (mobile.matches) return drawer();
    const hidden = body.classList.toggle("tree-hidden");
    store.set("tui:tree-hidden", hidden ? "1" : null);
    if (hidden) setFocus("main");
}

// The theme choice is system (nothing saved), light, or dark, picked in the top bar or cycled
// with c. BaseLayout's head script applies it before the first paint; this keeps it current
// and tells the page when the theme on screen changes ("tui:theme").
const THEME = "tui:theme";
const PICKS = ["system", "light", "dark"];
const root = document.documentElement;
const systemLight = matchMedia("(prefers-color-scheme: light)");
const picks = [...document.querySelectorAll<HTMLElement>("[data-theme-pick]")];
function applyTheme() {
    const saved = store.get(THEME);
    const pref = saved === "light" || saved === "dark" ? saved : "system";
    const system = systemLight.matches ? "light" : "dark";
    const theme = pref === "system" ? system : pref;
    const changed = root.dataset.theme !== theme;
    root.dataset.themePref = pref;
    root.dataset.theme = theme;
    for (const b of picks) b.setAttribute("aria-pressed", String(b.dataset.themePick === pref));
    picks[0].title = `follow the system setting (now ${system})`;
    document.querySelector('meta[name="theme-color"]')!.setAttribute("content", getComputedStyle(body).getPropertyValue("--bar").trim());
    if (changed) document.dispatchEvent(new CustomEvent("tui:theme"));
}

function setTheme(pref: string) {
    store.set(THEME, pref === "system" ? null : pref);
    applyTheme();
}

/** c: cycle the theme choice: system, light, dark. */
function cycleTheme() {
    setTheme(PICKS[(PICKS.indexOf(root.dataset.themePref!) + 1) % PICKS.length]);
}

function applyFilter() {
    const q = filter.value.trim().toLowerCase();
    for (const list of lists) {
        let any = false;
        for (const li of list.children as HTMLCollectionOf<HTMLElement>) {
            const hit = !q || li.textContent!.toLowerCase().includes(q);
            li.hidden = !hit;
            any ||= hit;
        }
        const none = list.nextElementSibling as HTMLElement | null;
        if (none?.classList.contains("no-match")) none.hidden = any;
    }
    if (!sel.main || !shown(sel.main)) select("main", items("main")[0] ?? null);
    else updateRuler();
}

function startFilter() {
    if (!lists.length) return;
    if (body.classList.contains("drawer-open")) drawer(false);
    setFocus("main");
    body.classList.add("filtering");
    filter.focus();
}

function endFilter(clear: boolean) {
    if (clear) {
        filter.value = "";
        applyFilter();
    }
    body.classList.remove("filtering");
    filter.blur();
}

function showHelp(show = help.hidden) {
    help.hidden = !show;
    body.classList.toggle("help-open", show);
}

function updateRuler() {
    const list = items(focus);
    let pos: string;
    if (list.length && sel[focus]) {
        pos = `${list.indexOf(sel[focus]!) + 1}/${list.length}`;
    } else {
        const pb = bodies[focus];
        const max = pb.scrollHeight - pb.clientHeight;
        pos = max <= 1 ? "All" : pb.scrollTop <= 0 ? "Top" : pb.scrollTop >= max - 1 ? "Bot" : `${Math.round((100 * pb.scrollTop) / max)}%`;
    }
    const q = filter.value.trim();
    ruler.textContent = (q ? `/${q}  ` : "") + pos;
}

/** Runs the action bound to a key. Returns false when the key was not used. */
function handle(key: string): boolean {
    if (!help.hidden) {
        if (["Escape", "?", "q", "Enter"].includes(key)) showHelp(false);
        return true;
    }
    switch (key) {
        case "j":
        case "ArrowDown":
            move(1);
            break;
        case "k":
        case "ArrowUp":
            move(-1);
            break;
        case "Enter":
            return open();
        case "l":
        case "ArrowRight":
            right();
            break;
        case "h":
        case "ArrowLeft":
            left();
            break;
        case "q":
        case "Backspace":
            up();
            break;
        case "g":
        case "Home":
            edge(false);
            break;
        case "G":
        case "End":
            edge(true);
            break;
        case " ":
        case "PageDown":
            page(1);
            break;
        case "b":
        case "PageUp":
            page(-1);
            break;
        case "Tab":
            switchPane();
            break;
        case "t":
            toggleTree();
            break;
        case "c":
            cycleTheme();
            break;
        case "/":
            startFilter();
            break;
        case "?":
            showHelp(true);
            break;
        case "Escape":
            if (body.classList.contains("drawer-open")) drawer(false);
            else if (filter.value) endFilter(true);
            else return false;
            break;
        case "1":
        case "2":
        case "3":
        case "4":
        case "5":
            location.href = jumps[+key - 1];
            break;
        default: {
            const el = document.querySelector<HTMLElement>(`[data-hotkey="${CSS.escape(key)}"]`);
            if (el) {
                el.click();
                break;
            }
            return !document.dispatchEvent(new CustomEvent("tui:key", { detail: key, cancelable: true }));
        }
    }
    return true;
}

// ── keyboard ──────────────────────────────────────────────────────────
addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const target = e.target as HTMLElement;
    const owner = target.closest<HTMLElement>("[data-own-keys]");
    if (owner) {
        if (e.key === "Escape") {
            owner.blur();
            bodies.main.focus({ preventScroll: true });
            e.preventDefault();
        }
        return;
    }
    if (target.closest("input, textarea, select, [contenteditable]")) return;
    if ((e.key === "Enter" || e.key === " ") && target.closest("button, summary, a[href]")) return;
    const key = e.key === " " && e.shiftKey ? "PageUp" : e.key;
    if (handle(key)) e.preventDefault();
});

// The mode tag reads CAPTURE while a [data-own-keys] element has the keys.
document.addEventListener("focusin", (e) =>
    body.classList.toggle("capture", !!(e.target as HTMLElement).closest("[data-own-keys]")),
);
document.addEventListener("focusout", () => body.classList.remove("capture"));

filter.addEventListener("input", applyFilter);
filter.addEventListener("keydown", (e) => {
    if (e.key === "Escape") endFilter(true);
    else if (e.key === "Enter") {
        endFilter(false);
        open();
    } else if (e.key === "ArrowDown") move(1);
    else if (e.key === "ArrowUp") move(-1);
    else return;
    e.preventDefault();
});
filter.addEventListener("blur", () => body.classList.remove("filtering"));

// ── mouse and touch ───────────────────────────────────────────────────
for (const p of ["tree", "main"] as Pane[]) {
    panes[p].addEventListener("pointerover", (e) => {
        if (e.pointerType !== "mouse") return;
        const el = (e.target as HTMLElement).closest<HTMLElement>("[data-item]");
        if (!el) return;
        if (focus !== p) setFocus(p);
        select(p, el, false);
    });
    panes[p].addEventListener("pointerdown", () => focus !== p && setFocus(p));
}
bodies.main.addEventListener("scroll", updateRuler, { passive: true });

panes.tree.addEventListener("click", (e) => {
    const twisty = (e.target as HTMLElement).closest(".twisty");
    if (twisty) toggleDir(twisty.closest<HTMLElement>(".dir")!);
});

// Buttons in the key bar, top bar, and help press their key. Keep focus where
// it is so tapping them doesn't close the on-screen keyboard while filtering.
document.addEventListener("mousedown", (e) => {
    if ((e.target as HTMLElement).closest("[data-key], [data-theme-pick]")) e.preventDefault();
});
document.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-key]");
    if (btn) handle(btn.dataset.key!);
    const pick = (e.target as HTMLElement).closest<HTMLElement>("[data-theme-pick]");
    // on small screens only the chosen option shows, so tapping it cycles
    if (pick) mobile.matches ? cycleTheme() : setTheme(pick.dataset.themePick!);
});
help.addEventListener("click", (e) => e.target === help && showHelp(false));
document.querySelector(".scrim")!.addEventListener("click", () => drawer(false));

addEventListener("pageshow", () => {
    if (body.classList.contains("drawer-open")) drawer(false);
    // the theme may have been switched on another page since this one was cached
    applyTheme();
});
systemLight.addEventListener("change", applyTheme);
addEventListener("storage", (e) => e.key === THEME && applyTheme());

// ── initial state ─────────────────────────────────────────────────────
applyTheme();
body.classList.toggle("has-filter", lists.length > 0);
const folded: string[] = JSON.parse(store.get(FOLDED) || "[]");
for (const dir of panes.tree.querySelectorAll<HTMLElement>(".dir")) {
    // keep the folder holding the current page open
    if (folded.includes(dir.dataset.dir!) && !location.pathname.startsWith(`/${dir.dataset.dir}/`)) {
        toggleDir(dir, false, false);
    }
}
select("tree", panes.tree.querySelector<HTMLElement>(".cur") ?? items("tree")[0] ?? null, !mobile.matches);
select("main", items("main")[0] ?? null, false);
setFocus("main");
