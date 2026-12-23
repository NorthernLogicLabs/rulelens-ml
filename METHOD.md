# Method and evidence

## Where the points come from

[scikit-learn make_moons](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_moons.html) generates 1,000 artificial examples with noise 0.22 and seed 42. The fruit story is illustrative only. It supplies no training data.

Stratified splits use seeds 42 and 43. The direct tree learns known labels on 600 examples. A 100-tree random forest fits those same examples. On another 200 points, the forest supplies predicted categories for training a shallow surrogate tree. A disjoint 200 points are used only for checking. All six depth limits use the same split. A minimum of five samples per leaf applies to the two small trees.

## How to read a rule

A [classification tree](https://scikit-learn.org/stable/modules/tree.html) chooses cuts that reduce the weighted mixture of categories in its child groups. Every root-to-leaf path becomes a rule. The conditions must all hold. A leaf with mixed categories predicts its majority class. In a tie, class 0 comes first.

The surrogate is a [global approximation](https://christophm.github.io/interpretable-ml-book/global.html) of the forest across the sampled distribution. Its rules describe the surrogate exactly. They cannot reveal the complete reasoning of all 100 trees or establish causation.

## Data flow

Python training → versioned JSON → local TypeScript prediction → linked map, path and scores. The browser never fits a model. Each node stores feature index, threshold, left child, right child, class 1 probability and sample count. A left child of −1 denotes a leaf. The browser uses Math.fround for input comparisons, keeps thresholds unrounded and combines the [forest probabilities](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html) before selecting a class.

## Checking results

| Depth limit | Tree accuracy | Surrogate accuracy | Fidelity | Disagreements |
|---|---:|---:|---:|---:|
|1|81.5%|79%|81%|38|
|2|88.5%|86.5%|88.5%|23|
|3|88.5%|86.5%|88.5%|23|
|4|88.5%|91%|91%|18|
|5|92.5%|94%|95%|10|
|6|92.5%|94%|95%|10|

Accuracy counts matches to known categories. Forest accuracy is 194/200 throughout. Fidelity counts matches to forest predictions. At depth 3 the surrogate uses five rules, averaging 2.4 conditions each. At (0, 0), the threshold near 0.362255 is the midpoint between training values near 0.361559 and 0.362951 at that node. Increasing x2 to +0.50 changes the path without changing the predicted class. This example corrected an early mistaken expectation that every threshold changes the category.

Exploring six depths with the same checking points makes these comparisons exploratory. Choosing a model this way would require fresh evaluation data to assess generalisation. Predictions outside the sampled curves may have little support.
