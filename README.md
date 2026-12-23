# RuleLens ML

Explore how machine learning makes decisions. An independent Northern Logic Labs project for people learning about classification and practitioners who want to inspect the model.

**Try it locally.** From this folder, run `python -m http.server 8742 --bind 127.0.0.1 --directory dist`. Open [the introduction](http://127.0.0.1:8742/). Try the one-question tree, explore four milestones in rule extraction, then take [the guided tour](http://127.0.0.1:8742/#guide). Stop the server with Ctrl+C. The compiled demo ships with the model data and needs no package installation. Opening the HTML file directly can block the model request.

## A two-minute experiment

1. Choose **Forest & surrogate** and set the depth limit to 3. Enter x1 = 0 and x2 = 0.
2. Select the third question. The purple line marks the threshold near 0.362255. Move x2 to +0.50. The new leaf also predicts class 0.
3. Enter −0.50 instead. The first question sends the star elsewhere. Expand the full tree and select the earlier question to preview its location.
4. Compare the forest prediction with the smaller tree. The ringed checking points show disagreements. Use **Reset** to return to the direct tree.

## Reproduce the results

Use Python 3.12 and Node 24 with npm. From the repository root in a POSIX shell:

```sh
python3.12 -m venv .venv
. .venv/bin/activate
python -m pip install -r python/requirements.txt
python -m pytest -q python
python python/export.py checks.json
npm ci --ignore-scripts
npm run build
npm test
```

On Windows use `py -3.12 -m venv .venv` and `.venv\Scripts\Activate.ps1` for the first two commands. The generated checks.json is local test data. Building updates the two JavaScript files in dist. Keep index.html, style.css and mark.svg in that directory.

## What's included

- [Training and rules](python/core.py) and [model export](python/export.py)
- [Browser prediction engine](src/engine.ts) and [interactive views](src/app.ts)
- [Technical notes and limitations](METHOD.md)
- [Security and verification](SECURITY.md)

OpenAI Codex assisted with research, code, tests, explanations and documentation. The project owner directed the educational design, questioned confusing examples and reviewed the original demonstration. The code checks compare predicted categories and tree paths with Python. They cannot establish how well a visitor understands an explanation.

## Version 0.1.1 · release candidate

First browser edition with two models to explore, six depth limits, three challenges, map previews and a case study. The original classroom material and internal evidence are private. See [licensing notes](NOTICE.md).
