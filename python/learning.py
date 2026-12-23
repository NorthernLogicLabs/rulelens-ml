"""Teaching views derived from the fitted tree, not illustrative invented decisions."""
import numpy as np
from numpy.typing import NDArray
from sklearn.tree import DecisionTreeClassifier

def path_checks(model: DecisionTreeClassifier, point: NDArray[np.float64]) -> list[dict]:
    values=np.asarray(point,dtype=np.float32)
    node=0; rows=[]
    while model.tree_.children_left[node]!=-1:
        feature=int(model.tree_.feature[node]); threshold=float(model.tree_.threshold[node])
        left=bool(values[feature]<=threshold)
        rows.append({'Step':len(rows)+1,'Condition followed':f'x{feature+1} {"<=" if left else ">"} {threshold:.6f}',
                     'Your value':float(values[feature]),'Satisfied?':'Yes', 'node':node,'feature':feature,'threshold':threshold})
        node=int(model.tree_.children_left[node] if left else model.tree_.children_right[node])
    return rows

def tree_dot(model: DecisionTreeClassifier, point: NDArray[np.float64]) -> str:
    active=set(model.decision_path(np.asarray(point).reshape(1,-1)).indices.tolist())
    lines=['digraph Tree { node [shape=box, style="rounded,filled", fontname="Arial"];']
    for n in range(model.tree_.node_count):
        leaf=model.tree_.children_left[n]==-1
        label=f'Leaf: predict class {int(model.classes_[np.argmax(model.tree_.value[n][0])])}' if leaf else f'Question: x{model.tree_.feature[n]+1} <= {model.tree_.threshold[n]:.3f}?'
        lines.append(f'{n} [label="{label}", fillcolor="{"#FFE59A" if n in active else "#F1F4F7"}"];')
        if not leaf:
            for child,answer in [(model.tree_.children_left[n],'Yes'),(model.tree_.children_right[n],'No')]:
                lines.append(f'{n} -> {child} [label="{answer}", penwidth={3 if child in active and n in active else 1}];')
    return '\n'.join(lines+['}'])
