"""Reproducible models and lossless tree rules. No network or saved model loading."""
from dataclasses import dataclass
import math
import numpy as np
from numpy.typing import NDArray
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

@dataclass(frozen=True)
class Rule:
    conditions: tuple[tuple[int, float, bool], ...]
    prediction: int

    def matches(self, values: NDArray[np.float64]) -> bool:
        # sklearn converts prediction inputs to float32 before comparing thresholds.
        x = np.asarray(values, dtype=np.float32)
        return all((float(x[f]) <= t) if left else (float(x[f]) > t)
                   for f, t, left in self.conditions)

    def text(self) -> str:
        terms = [f'x{f+1} {"<=" if left else ">"} {t:.6f}' for f,t,left in self.conditions]
        return f'IF {" AND ".join(terms) or "TRUE"} THEN class {self.prediction}'

def extract_rules(model: DecisionTreeClassifier) -> list[Rule]:
    rules: list[Rule] = []
    def visit(node: int, path: tuple[tuple[int,float,bool], ...]) -> None:
        tree = model.tree_
        if tree.children_left[node] == -1:
            rules.append(Rule(path, int(model.classes_[np.argmax(tree.value[node][0])])) )
            return
        feature, threshold = int(tree.feature[node]), float(tree.threshold[node])
        visit(int(tree.children_left[node]), path + ((feature,threshold,True),))
        visit(int(tree.children_right[node]), path + ((feature,threshold,False),))
    visit(0, ())
    return rules

def validate_point(x1: float, x2: float) -> NDArray[np.float64]:
    if not all(math.isfinite(x) and -3 <= x <= 3 for x in (x1,x2)):
        raise ValueError('Coordinates must be finite numbers between -3 and 3.')
    return np.array([x1,x2], dtype=np.float64)

def build(depth: int = 3) -> dict:
    if type(depth) is not int or not 1 <= depth <= 6:
        raise ValueError('Depth must be an integer from 1 to 6.')
    x,y = make_moons(n_samples=1000, noise=0.22, random_state=42)
    ids = np.arange(len(y))
    train, rest = train_test_split(ids,test_size=.4,stratify=y,random_state=42)
    extraction, test = train_test_split(rest,test_size=.5,stratify=y[rest],random_state=43)
    teacher = RandomForestClassifier(n_estimators=100,random_state=42,n_jobs=1).fit(x[train],y[train])
    direct = DecisionTreeClassifier(max_depth=depth,min_samples_leaf=5,random_state=42).fit(x[train],y[train])
    surrogate = DecisionTreeClassifier(max_depth=depth,min_samples_leaf=5,random_state=42).fit(x[extraction],teacher.predict(x[extraction]))
    truth = y[test]
    tp, dp, sp = teacher.predict(x[test]), direct.predict(x[test]), surrogate.predict(x[test])
    metrics = dict(depth=depth, teacher_accuracy=float(np.mean(tp==truth)),
                   direct_accuracy=float(np.mean(dp==truth)),surrogate_accuracy=float(np.mean(sp==truth)),
                   fidelity=float(np.mean(tp==sp)), disagreements=int(np.sum(tp!=sp)),evaluation_n=len(test))
    for name,model in [('direct',direct),('surrogate',surrogate)]:
        rules=extract_rules(model)
        metrics[name+'_rules']=len(rules)
        metrics[name+'_actual_depth']=model.get_depth()
        metrics[name+'_mean_conditions']=float(np.mean([len(r.conditions) for r in rules]))
    return dict(x=x,y=y,train=train,extraction=extraction,test=test,teacher=teacher,direct=direct,surrogate=surrogate,metrics=metrics)
