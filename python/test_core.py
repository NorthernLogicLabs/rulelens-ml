import numpy as np
import pytest
from core import build,extract_rules,validate_point

@pytest.mark.parametrize('depth',range(1,7))
def test_rules_and_splits(depth: int) -> None:
    d=build(depth)
    assert not set(d['train']) & set(d['test'])
    assert not set(d['extraction']) & set(d['test'])
    assert not set(d['train']) & set(d['extraction'])
    assert len(set(d['train'])|set(d['extraction'])|set(d['test']))==1000
    for name in ['direct','surrogate']:
        model=d[name]; rules=extract_rules(model)
        probes=list(d['x'])
        for rule in rules:
            for f,t,_ in rule.conditions:
                for v in [np.nextafter(np.float32(t),np.float32(-np.inf)),np.float32(t),np.nextafter(np.float32(t),np.float32(np.inf)),t]:
                    x=np.zeros(2); x[f]=v; probes.append(x)
        expected=model.predict(np.array(probes))
        for x,y in zip(probes,expected):
            matching=[r for r in rules if r.matches(x)]
            assert len(matching)==1
            assert matching[0].prediction==y
    test=d['test']; m=d['metrics']
    assert m['fidelity']==np.count_nonzero(d['teacher'].predict(d['x'][test])==d['surrogate'].predict(d['x'][test]))/len(test)
    for name in ['teacher','direct','surrogate']:
        assert m[name+'_accuracy']==np.count_nonzero(d[name].predict(d['x'][test])==d['y'][test])/len(test)
    assert build(depth)['metrics']==m

@pytest.mark.parametrize('depth',[0,7,True,2.5,'3'])
def test_invalid_depth(depth: object) -> None:
    with pytest.raises(ValueError): build(depth)

@pytest.mark.parametrize('x',[float('nan'),float('inf'),-3.1,3.1])
def test_invalid_point(x: float) -> None:
    with pytest.raises(ValueError): validate_point(x,0)

def test_beginner_exercise_and_path() -> None:
    from learning import path_checks,tree_dot
    d=build(3); model=d['surrogate']
    first=validate_point(0,0); moved=validate_point(0,.5)
    assert model.predict([first])[0]==0
    assert model.predict([moved])[0]==0
    assert path_checks(model,first)!=path_checks(model,moved)
    for point in [first,moved]:
        checks=path_checks(model,point)
        rule=next(r for r in extract_rules(model) if r.matches(point))
        assert len(checks)==len(rule.conditions)
        assert all(row['Satisfied?']=='Yes' for row in checks)
        assert set(row['node'] for row in checks).issubset(set(model.decision_path([point]).indices))
        assert 'Leaf: predict class' in tree_dot(model,point)
