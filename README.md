# RuleLens ML

**[Launch the live demo](https://rulelens-ml.kajaqtuc.chatgpt.site/)** · [Take the guided tour](https://rulelens-ml.kajaqtuc.chatgpt.site/#guide) · [Read the case study](https://rulelens-ml.kajaqtuc.chatgpt.site/#case)

Can five rules explain a forest of 100 decision trees? In this experiment, they reproduce **177 of 200 predictions**. RuleLens ML lets you explore the other 23 and see where a simpler explanation falls short.

An interactive machine learning project by [Northern Logic Labs](https://github.com/NorthernLogicLabs). The demo runs in your browser without installation or sign-in.

[![RuleLens ML showing the star at x1 = 0 and x2 = 0.50. The selected question highlights the corresponding threshold in purple. The smaller tree predicts class 0 and the forest predicts class 1.](docs/images/rulelens-ml.png)](https://rulelens-ml.kajaqtuc.chatgpt.site/#lab)

## Try it in two minutes

1. Open the [model lab](https://rulelens-ml.kajaqtuc.chatgpt.site/#lab) and choose **Same class, new leaf** from **Load example…**. This starts the smaller tree at depth 3 with both coordinates set to zero.
2. Select the third question. The purple line shows the **threshold**, a dividing value near 0.362255.
3. Change **x2** to **0.50**. The answer to the third question changes from Yes to No. The two paths end at different leaves, but both predict class 0. The forest predicts class 1 at the new point.
4. Now try **-0.50**. The first question sends the star down a different branch. Expand **Explore the full tree** and select the earlier question to see where it applies.

## What the rules explain

**Decision tree.** Follow the highlighted questions from the top of the tree to a leaf. Combine the conditions with AND to get an IF–THEN rule that describes exactly how that tree made its prediction.

**Forest and surrogate.** A random forest combines predictions from many trees. A smaller tree called a *surrogate* learns to imitate the forest. Ringed examples show where the two models disagree. Try changing the depth limit to see how the number of rules and the agreement rate change.

## Results at depth 3

All comparisons use the same 200 examples set aside for checking.

| Measure | What counts as a match? | Matches | Rate |
|---|---|---:|---:|
| Direct tree accuracy | Tree and known category | 177 | 88.5% |
| Forest accuracy | Forest and known category | 194 | 97.0% |
| Surrogate accuracy | Surrogate and known category | 173 | 86.5% |
| Surrogate fidelity | Surrogate and forest | 177 | 88.5% |

A shared mistake counts towards fidelity. It earns no accuracy credit. The examples are synthetic, and comparing depths on the same points is exploratory. See [methods, results for all six depths and limitations](METHOD.md).

## How it works

- **Python and scikit-learn** generate 1,000 points. The direct tree and forest train on 600 labelled examples. The surrogate learns the forest’s predictions on a separate 200 points. The final 200 are reserved for evaluation.
- **[Model export](python/export.py)** saves the trained trees as JSON. Changing depth in the browser selects a previously trained tree.
- **[TypeScript](src/engine.ts)** follows the branches using the stored thresholds. The [interactive views](src/app.ts) show the path, map and rule together. Display rounding does not affect the comparisons.
- **[Verification](verify.mjs)** checks the browser logic against [Python](python/core.py), including points near split boundaries. The reviewed build passed 1,473 point and depth comparisons.

## Run locally

From the repository root, start a local server with Python. The compiled demo is included in `dist/`.

```sh
python -m http.server 8742 --bind 127.0.0.1 --directory dist
```

Open [the local app](http://127.0.0.1:8742/) and stop the server with Ctrl+C. Opening the HTML file directly can prevent the browser from loading the model data.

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

## Project notes

The project owner shaped the learning exercises and reviewed the explanations. OpenAI Codex assisted with research, coding, tests and documentation. An early test assumed that crossing a threshold would change the prediction. Checking both paths revealed two leaves with the same category, which became the exercise above.

[Security and verification](SECURITY.md) · [MIT licence for original code](LICENSE) · [Attribution and branding](NOTICE.md)

**Northern Logic Labs** · Secure by design. Driven by curiosity.
