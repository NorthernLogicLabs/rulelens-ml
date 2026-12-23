import { trace, forest, } from "./engine.js";
const el = (id) => document.getElementById(id);
const input = (id) => el(id);
const put = (id, text) => {
    el(id).textContent = text;
};
const svg = document.querySelector("svg");
const fmt = (n) => String(+n.toFixed(6));
const pct = (n) => (100 * n).toFixed(1) + "%";
const x = (v) => 42 + (v + 1.7) * 112;
const y = (v) => 301 - (v + 1.3) * 92;
const ink = ["#1954a3", "#b64034"];
let mode = "direct", depth = 3, p = [0, 0], selected = -1, data;
const games = [
    [
        "At depth 1, move x2 from 0 to 0.50. Will the class change?",
        "Yes",
        "No",
        "Yes. The point crosses the only threshold. It moves from class 1 to class 0.",
    ],
    [
        "At depth 3, move x2 from 0 to +0.50 with x1 at zero. What changes?",
        "The class too",
        "The path only",
        "The path changes. The third question splits at about 0.362255, but both leaves predict class 0. At −0.50 the star never reaches that question.",
    ],
    [
        "If the surrogate copies a wrong forest prediction, which score rewards that match?",
        "Fidelity",
        "Accuracy",
        "Fidelity counts agreement with the forest. Accuracy counts agreement with the known category. A shared error earns no accuracy credit.",
    ],
];
let game = 0;
let ringIds = new Set();
let lastTree;
function table(id, heads, rows) {
    const t = document.createElement("table");
    for (const [i, row] of [heads, ...rows].entries()) {
        const tr = t.insertRow();
        for (const v of row) {
            const cell = document.createElement(i ? "td" : "th");
            cell.textContent = String(v);
            tr.append(cell);
        }
    }
    el(id).replaceChildren(t);
}
function route() {
    const name = location.hash.slice(1);
    const current = ["case", "guide", "lab"].includes(name) ? name : "welcome";
    for (const id of ["case", "guide", "lab", "welcome"])
        el(id).hidden = id !== current;
    document
        .querySelectorAll("nav a")
        .forEach((a) => a.getAttribute("href") === "#" + current
        ? a.setAttribute("aria-current", "page")
        : a.removeAttribute("aria-current"));
    window.scrollTo(0, 0);
}
function draw(t, path) {
    let areas = "", lines = "", axes = "", dots = "";
    function walk(i, l, r, b, u) {
        const [f, v, a, c, prob] = t[i];
        if (a < 0) {
            areas +=
                '<rect x="' +
                    x(l) +
                    '" y="' +
                    y(u) +
                    '" width="' +
                    (x(r) - x(l) + 0.15) +
                    '" height="' +
                    (y(b) - y(u) + 0.15) +
                    '" fill="' +
                    (prob > 0.5 ? "#fce5de" : "#dfedfe") +
                    '"/>';
            return;
        }
        if (path.includes(i) || selected === i) {
            const mark = selected === i;
            lines +=
                '<path d="M' +
                    x(f ? l : v) +
                    " " +
                    y(f ? v : b) +
                    " L" +
                    x(f ? r : v) +
                    " " +
                    y(f ? v : u) +
                    '" stroke="' +
                    (mark ? "#6e35ac" : "#445a72") +
                    '" stroke-width="' +
                    (mark ? 3 : 1.6) +
                    '" stroke-dasharray="' +
                    (mark ? "none" : "6 4") +
                    '"/>';
        }
        if (f) {
            walk(a, l, r, b, v);
            walk(c, l, r, v, u);
        }
        else {
            walk(a, l, v, b, u);
            walk(c, v, r, b, u);
        }
    }
    walk(0, -1.7, 2.7, -1.3, 1.8);
    for (let z = -1; z <= 2; z++) {
        axes +=
            '<text x="' + x(z) + '" y="321" text-anchor="middle">' + z + "</text>";
        if (z < 2)
            axes +=
                '<text x="30" y="' +
                    (y(z) + 4) +
                    '" text-anchor="end">' +
                    z +
                    "</text>";
    }
    if (t !== lastTree) {
        ringIds = new Set(data.points
            .filter(([, a, b]) => mode === "surrogate" &&
            trace(t, [a, b]).label !== forest(data.forest, [a, b]))
            .map((row) => row[0]));
        lastTree = t;
    }
    for (const [id, a, b, k] of data.points) {
        const ring = ringIds.has(id);
        dots +=
            '<g transform="translate(' +
                x(a) +
                " " +
                y(b) +
                ')" fill="' +
                ink[k] +
                '">' +
                (ring
                    ? '<circle r="6.5" stroke="#14253a" fill="none" stroke-width="1.5"/>'
                    : "") +
                (k ? '<path d="M0 -4.6L4.6 3.8H-4.6Z"/>' : '<circle r="3.6"/>') +
                "</g>";
    }
    // All variable SVG geometry comes from validated numbers and fixed colour constants.
    svg.innerHTML =
        areas +
            axes +
            '<text x="270" y="337">x1</text><text x="4" y="134">x2</text>' +
            dots +
            lines +
            '<path transform="translate(' +
            x(p[0]) +
            " " +
            y(p[1]) +
            ')" fill="#ffca38" stroke="#0d233b" stroke-width="2.4" d="M0 -14L4 -4L14 -4L6 3L9 13L0 7L-9 13L-6 3L-14 -4L-4 -4Z"/>';
}
function render() {
    const level = data.levels[depth - 1], t = level[mode], m = level.metrics;
    const { label, path } = trace(t, p);
    const teacher = forest(data.forest, p);
    const leaf = t[path[path.length - 1]];
    const terms = [];
    put("definition", mode === "direct"
        ? "The tree learns from known categories. Try moving the star across a dashed line."
        : "The surrogate is a small tree trained to copy the forest. Rings mark where they disagree.");
    put("level", String(depth));
    input("depth").value = String(depth);
    for (const id of ["direct", "surrogate"])
        el(id).setAttribute("aria-pressed", String(mode === id));
    put("prediction", (mode === "direct" ? "Tree" : "Surrogate") + " · Class " + label);
    put("steps", path.length - 1 + " steps · limit " + depth);
    put("rings", mode === "direct" ? "" : "◯ Disagreement");
    draw(t, path);
    function question(i, name) {
        const btn = document.createElement("button");
        btn.textContent = name;
        btn.classList.toggle("selected", selected === i);
        btn.setAttribute("aria-pressed", String(selected === i));
        btn.onclick = () => {
            selected = selected === i ? -1 : i;
            draw(t, path);
            document
                .querySelectorAll("[data-node]")
                .forEach((n) => {
                const active = n.dataset.node === String(selected);
                n.classList.toggle("selected", active);
                n.setAttribute("aria-pressed", String(active));
            });
            describe();
        };
        btn.dataset.node = String(i);
        return btn;
    }
    function describe() {
        const info = mode === "direct"
            ? ""
            : "Forest predicts class " +
                teacher +
                ". " +
                (teacher === label ? "Models agree. " : "Models disagree. ");
        put("compare", info +
            (selected < 0
                ? "Dashed lines follow the star. Thresholds shown above are rounded."
                : (path.includes(selected)
                    ? "Selected step"
                    : "Preview outside this path") +
                    " · Purple line at x" +
                    (t[selected][0] + 1) +
                    " = " +
                    t[selected][1]));
    }
    describe();
    const steps = el("path");
    steps.replaceChildren();
    path.slice(0, -1).forEach((i, j) => {
        const [f, v, a] = t[i], yes = path[j + 1] === a;
        terms.push("x" + (f + 1) + (yes ? " ≤ " : " > ") + fmt(v));
        steps.append(question(i, j +
            1 +
            "   ·   x" +
            (f + 1) +
            " ≤ " +
            fmt(v) +
            " ?   →   " +
            (yes ? "Yes" : "No") +
            "  (" +
            fmt(p[f]) +
            ")"));
    });
    const result = document.createElement("div");
    result.className = "leaf";
    result.textContent =
        "Leaf → Class " +
            label +
            " · " +
            Math.round(Math.max(leaf[4], 1 - leaf[4]) * leaf[5]) +
            " of " +
            leaf[5] +
            " training examples";
    steps.append(result);
    put("rule", "IF " + terms.join(" AND ") + " THEN class " + label);
    const root = el("tree");
    root.replaceChildren();
    function branch(parent, i, prefix) {
        const [f, v, a, c, prob] = t[i], box = document.createElement("div");
        parent.append(box);
        if (a === -1) {
            box.textContent = prefix + "Class " + Number(prob > 0.5);
            if (path.includes(i))
                box.className = "leaf";
            return;
        }
        const btn = question(i, prefix + "x" + (f + 1) + " ≤ " + fmt(v) + " ?");
        btn.classList.toggle("active", path.includes(i));
        box.append(btn);
        branch(box, a, "Yes · ");
        branch(box, c, "No · ");
    }
    branch(root, 0, "");
    const metrics = el("metrics");
    metrics.replaceChildren();
    const pairs = [
        [pct(m[mode + "_accuracy"]), "Accuracy"],
        [String(m[mode + "_rules"]), "Leaf rules"],
        [m[mode + "_mean_conditions"].toFixed(1), "Avg. conditions per rule"],
        [String(m[mode + "_actual_depth"]), "Actual depth"],
    ];
    if (mode === "surrogate")
        pairs.push([pct(m.fidelity), "Fidelity"], [m.disagreements + "/200", "Disagreements"], [pct(m.teacher_accuracy), "Forest accuracy"]);
    for (const [value, name] of pairs) {
        const span = document.createElement("span"), b = document.createElement("b");
        b.textContent = value;
        span.append(b, name);
        metrics.append(span);
    }
}
function update(point) {
    p = point;
    selected = -1;
    input("x").value = String(p[0]);
    input("y").value = String(p[1]);
    put("error", "");
    render();
}
function loadExample(which) {
    mode = which === "change" ? "direct" : "surrogate";
    depth = which === "change" ? 1 : 3;
    update([0, which === "diff" ? -0.5 : 0]);
    location.hash = "lab";
    window.scrollTo(0, 0);
}
function challenge() {
    const [q, a, b, answer] = games[game];
    put("question", q);
    put("feedback", "");
    const holder = el("answers");
    holder.replaceChildren();
    for (const choice of [a, b]) {
        const btn = document.createElement("button");
        btn.textContent = choice;
        btn.onclick = () => {
            if (game < 2) {
                mode = game === 0 ? "direct" : "surrogate";
                depth = game === 0 ? 1 : 3;
                update([0, 0.5]);
                selected = trace(data.levels[depth - 1][mode], p).path.at(-2) ?? -1;
                render();
            }
            else {
                mode = "surrogate";
                depth = 3;
                update([0, -0.5]);
            }
            put("feedback", (choice === (game === 1 ? b : a)
                ? "Correct. "
                : "Take another look. ") + answer);
            el("feedback").scrollIntoView({ block: "nearest" });
        };
        holder.append(btn);
    }
    put("next", game === 2 ? "Read the case study →" : "Next challenge →");
}
async function start() {
    const res = await fetch("models.json");
    if (!res.ok)
        throw Error();
    data = (await res.json());
    if (data.version !== 1 ||
        data.levels.length !== 6 ||
        data.forest.length !== 100 ||
        data.points.length !== 200)
        throw Error();
    for (const t of [
        ...data.forest,
        ...data.levels.flatMap((l) => [l.direct, l.surrogate]),
    ]) {
        if (!t.length ||
            !t.every(([f, v, a, b, pr, n], i) => [f, v, a, b, pr, n].every(Number.isFinite) &&
                pr >= 0 &&
                pr <= 1 &&
                (a === -1
                    ? b === -1
                    : (f === 0 || f === 1) &&
                        a > i &&
                        b > i &&
                        a < t.length &&
                        b < t.length)))
            throw Error();
    }
    if (!data.points.every((row) => row.length === 4 &&
        row.every(Number.isFinite) &&
        [0, 1].includes(row[3])))
        throw Error();
    table("rows", ["ID", "x1", "x2", "Known class"], data.preview.map(([i, a, b, k]) => [i, a.toFixed(4), b.toFixed(4), k]));
    table("scores", [
        "Depth",
        "Tree accuracy",
        "Forest accuracy",
        "Surrogate accuracy",
        "Fidelity",
    ], data.levels.map(({ metrics: m }) => [
        m.depth,
        pct(m.direct_accuracy),
        pct(m.teacher_accuracy),
        pct(m.surrogate_accuracy),
        pct(m.fidelity),
    ]));
    const fruit = () => {
        const grams = input("weight").valueAsNumber;
        put("fruit", grams + " g → " + (grams <= 150 ? "Apple" : "Orange"));
    };
    fruit();
    input("weight").oninput = fruit;
    for (const k of ["direct", "surrogate"])
        el(k).onclick = () => {
            mode = k;
            update(p);
            game = k === "direct" ? 0 : 1;
            challenge();
        };
    input("depth").oninput = () => {
        depth = input("depth").valueAsNumber;
        update(p);
    };
    for (const id of ["x", "y"])
        input(id).oninput = () => {
            const a = input("x").valueAsNumber, b = input("y").valueAsNumber;
            if (!(a >= -1.7 && a <= 2.7 && b >= -1.3 && b <= 1.8)) {
                put("error", "Enter x1 from −1.7 to 2.7 and x2 from −1.3 to 1.8. Showing last valid point.");
                return;
            }
            p = [a, b];
            selected = -1;
            put("error", "");
            render();
        };
    function move(e) {
        const v = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        update([
            +Math.max(-1.7, Math.min(2.7, (v.x - 42) / 112 - 1.7)).toFixed(2),
            +Math.max(-1.3, Math.min(1.8, (301 - v.y) / 92 - 1.3)).toFixed(2),
        ]);
    }
    svg.onpointerdown = (e) => {
        svg.setPointerCapture(e.pointerId);
        move(e);
    };
    svg.onpointermove = (e) => {
        if (svg.hasPointerCapture(e.pointerId))
            move(e);
    };
    el("reset").onclick = () => {
        mode = "direct";
        depth = 3;
        game = 0;
        challenge();
        update([0, 0]);
        document.querySelectorAll("details").forEach((d) => (d.open = false));
    };
    el("begin").onclick = () => {
        loadExample("change");
        game = 0;
        challenge();
    };
    el("try").onclick = () => {
        loadExample("same");
        game = 1;
        challenge();
    };
    el("example").onchange = () => {
        const box = el("example");
        if (box.value) {
            game = box.value === "change" ? 0 : box.value === "same" ? 1 : 2;
            challenge();
            loadExample(box.value);
        }
        box.value = "";
    };
    el("next").onclick = () => {
        if (game === 2) {
            location.hash = "case";
            return;
        }
        game++;
        challenge();
        loadExample(game === 1 ? "same" : "diff");
    };
    const first = data.levels[0].direct;
    const threshold = first[0][1];
    put("ask", "Is x2 less than or equal to " + fmt(threshold) + "?");
    function illustrate(high) {
        const height = high ? 0.5 : 0;
        const answer = trace(first, [0, height]);
        const left = answer.path[1] === first[0][2];
        for (const [side, index, active] of [
            ["yes", 2, left],
            ["no", 3, !left],
        ]) {
            put(side, (side === "yes" ? "Yes" : "No") +
                " → Class " +
                Number(first[first[0][index]][4] > 0.5));
            el(side).classList.toggle("chosen", active);
        }
        el("low").setAttribute("aria-pressed", String(!high));
        el("high").setAttribute("aria-pressed", String(high));
        put("why", (left ? "Yes. " : "No. ") +
            height +
            (left ? " is below " : " is above ") +
            "the dividing value, so the tree predicts class " +
            answer.label +
            ". The tree learned this dividing value, called a threshold, from 600 examples. It’s rounded here.");
    }
    el("low").onclick = () => illustrate(false);
    el("high").onclick = () => illustrate(true);
    illustrate(false);
    window.onhashchange = route;
    render();
    challenge();
    route();
    el("status").hidden = true;
}
start().catch(() => {
    put("status", "The model files could not be loaded. Check the connection and reload the page.");
    el("status").hidden = false;
});
