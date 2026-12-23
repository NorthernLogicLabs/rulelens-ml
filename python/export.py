"""Build the public model data and optional private cross-runtime test fixture."""
import json
import sys
from pathlib import Path
import numpy as np
from core import build

root = Path(__file__).resolve().parents[1]

def pack(model):
    t = model.tree_
    return [[int(t.feature[i]), float(t.threshold[i]), int(t.children_left[i]),
             int(t.children_right[i]), float(t.value[i, 0, 1]), int(t.n_node_samples[i])]
            for i in range(t.node_count)]

data = dict(version=1, levels=[])
checks = []
for depth in range(1, 7):
    b = build(depth)
    x, y, ids = b['x'], b['y'], b['test']
    if depth == 1:
        data.update(forest=[pack(t) for t in b['teacher'].estimators_],
                    points=[[int(i),*x[i],int(y[i])] for i in ids],
                    preview=[[i,*x[i],int(y[i])] for i in range(10)])
    data['levels'].append(dict(direct=pack(b['direct']), surrogate=pack(b['surrogate']),
                               metrics=b['metrics']))
    if len(sys.argv)>1:
        samples = list(x[ids]) + [[0,0],[0,.5],[0,-.5]]
        for name in ('direct','surrogate'):
            t = b[name].tree_
            paths = b[name].decision_path(x).tocsc()
            for node, f in enumerate(t.feature):
                if f < 0:
                    continue
                q = x[paths[:,node].nonzero()[0][0]].copy()
                v = np.float32(t.threshold[node])
                for a in [t.threshold[node], np.nextafter(v,np.float32(-np.inf)), np.nextafter(v,np.float32(np.inf))]:
                    q[f] = a
                    samples.append(q.copy())
        z = np.array(samples)
        checks.append(dict(points=z.tolist(), forest=b['teacher'].predict(z).tolist(),
            **{name:[[int(b[name].predict(z)[i]),row.indices.tolist()] for i,row in
               enumerate(b[name].decision_path(z))] for name in ('direct','surrogate')}))
    print(depth, b['metrics']['direct_accuracy'], b['metrics']['surrogate_accuracy'], b['metrics']['fidelity'])
(root/'dist').mkdir(exist_ok=True)
(root/'dist/models.json').write_text(json.dumps(data,allow_nan=False,separators=(',',':')),encoding='utf8')
if len(sys.argv)>1:
    Path(sys.argv[1]).write_text(json.dumps(checks),encoding='utf8')
