export function trace(tree, p) {
    if (!p.every((n) => Number.isFinite(n) && Math.abs(n) <= 3))
        throw Error("Coordinates out of range");
    const path = [];
    let i = 0;
    while (path.length < tree.length) {
        path.push(i);
        const [f, t, l, r, probability] = tree[i];
        if (l === -1)
            return { path, probability, label: Number(probability > 0.5) };
        i = Math.fround(p[f]) <= t ? l : r;
    }
    throw Error("Invalid tree");
}
export function forest(trees, p) {
    let a = 0, b = 0;
    for (const t of trees) {
        const v = trace(t, p).probability;
        a += 1 - v;
        b += v;
    }
    return Number(b > a);
}
