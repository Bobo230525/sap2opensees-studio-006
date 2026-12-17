# 006(result) — conversion evaluation

**Original model** `006(result).s2k`  
**Converted model** `006(result)_opensees.py`  
**SAP2000** 26.3.0 · **units** `KN, m, C` (forces in `KN`, lengths in `m`, moments in `KN·m`, temperatures in `C`)  
**Evaluated** 2026-11-11 15:45 · by the evaluator in `4_Evaluation/evaluator`

The comparison is deterministic: the same two files give the same numbers. No quantity is converted, so every number below is in the SAP2000 export's own units.

## What was compared

* **Model** — 24 joints, 76 frames, 0 areas, 4 restrained joints and 0 joint-spring supports.
* **Modal** — case `MODAL`, 12 modes evaluated.
* **Static** — case(s) `DEAD`, `LIVE`, `WIND`.
* **Tolerances** — read from `Criteria for linear model.md`.
* **Not compared** — time-history / dynamic response. This evaluator covers the linear criteria only.

## Verdict

> **Every criterion that could be evaluated is within tolerance.**

| Level | Item | Measured | Tolerance | Required | Result |
|---|---|---|---|---|---|
| Model definition | Nodes, elements, sections, materials | 24 of 24 joints, 76 of 76 elements, 1 section(s) | equivalent | always | ✅ pass |
| Modal | MAC | 1.000 (worst of 12 paired mode groups) | > 0.9 | always | ✅ pass |
| Modal | Period | 0.00% (worst: SAP2000 mode 4 = 0.044234 s vs OpenSees mode 4 = 0.044234 s) | < 5.00% | always | ✅ pass |
| Static | Displacement (signed) | signed R² 1.00000, corr +1.00000, cosine +1.00000, RMSE 6.88e-06 m, max\|err\| 2.00e-05 m (worst case `WIND`; 0.02% of the peak) | signed R² ≥ 0.995, corr > 0 and < 2.00% of the peak | always | ✅ pass |
| Static | Reaction force (per support assembly) | 0.05% vector error, cosine +1.00000 (worst case `1.2D+1.2L+1.2W`, joints 7: SAP2000 6.949 KN → OpenSees 6.952 KN; resultant magnitudes differ by 0.04%) | every support vector < 2.00%, cosine ≥ 0 | always | ✅ pass |
| Static | Reaction moment (per support assembly) | not applicable: SAP2000 reports no support moment | < 2.00% | when moments are present | — not evaluated |
| Static | Reaction equilibrium | 0.00% total-force vector error, cosine +1.00000 (case `WIND`) | < 2.00%, cosine ≥ 0 | always | ✅ pass |
| Static | Reaction on inactive DOFs | not applicable: all six DOFs are active | < 2.00% | when SAP2000 switches DOFs off | — not evaluated |
| Dynamic | Peak displacement / acceleration | not evaluated | as in the criteria file | if dynamic | — not evaluated |

### What each row measures

* **Nodes, elements, sections, materials** — every SAP2000 joint must have a node at that point, and every element must be accounted for. Matching is by coordinate, so a reordered numbering is not a difference and a joint that has moved cannot hide behind a matching label. Idealisations the conversion performs on purpose — a member split at a joint lying on it, a member with an end offset — are named in section 1, not counted against this row.
* **MAC** — Modal Assurance Criterion: how similar two mode shapes are, built from the mode-shape values at the matched joints over the three translations. **1.0 means the two shapes are the same shape** (an overall scale factor and an overall sign do not count); 0 means they are unrelated. Modes are paired by MAC, so the two sides finding the modes in a different order is handled. This row reports the worst pair.
* **Period** — for each MAC-paired mode, `|T(OpenSees) − T(SAP2000)| / T(SAP2000)`, in seconds. This row reports the worst pair.
* **Displacement (signed)** — at the matched joints, in the export's length unit. The headline R² is `1 - SSE/SST`, so a globally reversed response fails; the signed correlation and direction cosine are printed beside it. Peak difference is retained as a separate limit.
* **Reaction force (per support assembly)** — the complete force vector is compared at the same support, not the largest SAP2000 reaction against the largest OpenSees one. Joints on one rigid body are summed before comparison because their individual split is statically indeterminate. A negative direction cosine fails even when magnitudes match.
* **Reaction moment (per support assembly)** — the same vector and sign test for the moment about the assembly centroid. It is separate from force because the two have different units.
* **Reaction equilibrium** — the sum of all support force vectors must match. This checks total load transfer; it does not replace the per-support distribution test.
* **Reaction on inactive DOFs** — when SAP2000 switches a global direction off, the converted model must not record a reaction in that direction. Fixing the DOF alone is not sufficient if the element still carries stiffness there.

## 1. Model definition

Matched **by coordinate**, never by label (tolerance 1.0e-06 m).

| | SAP2000 | OpenSees | matched |
|---|---|---|---|
| joints / nodes | 24 | 112 | **24** |
| elements | 76 | 164 | **76** |

Of the 76 SAP2000 elements: 76 matched one-to-one.

**Sections and materials.** All 1 section(s) in use carry SAP2000's own properties after its specified stiffness modifiers (`E`, `A`, `I22`, `I33`, `J`, `G` for frames; `E`, `nu`, `h` for isotropic shells and all nine `E1/E2/E3`, `nu12/nu23/nu13`, `G12/G23/G13` constants for orthotropic shells) and the same number of elements uses each of them. This row is a separate check from the coordinate match above: a wrong section assignment leaves every joint and element in place and still changes the stiffness.

**Nothing the SAP2000 model has is missing from the converted model.**

The converted model has **88 extra nodes sitting exactly on a SAP2000 joint**. A member hinged at both ends is emitted between two such nodes, tied back to their joint with `equalDOF`, so this is expected — but it is where a release or a tie could have gone wrong, and it is worth reading against the conversion report.

The converted model also has **88 unaccounted elements** (ZeroLength ×88).

## 2. Modal

SAP2000 case **`MODAL`** (12 modes) against the converted model's eigen analysis (24 modes available). Modes are paired by MAC rather than by mode number. Extra OpenSees modes are retained during matching so that one local mode on either side cannot shift every later pair. Adjacent modes whose periods differ by no more than 0.15% are compared as a subspace, because individual eigenvectors in a repeated eigenspace are not unique. The periods below are compared for the pairs that came out.

| SAP mode | OpenSees mode | MAC (1.0 = same shape) | SAP period (s) | OpenSees period (s) | difference |
|---|---|---|---|---|---|
| 1 | 1 | 1.0000 | 0.285014 | 0.28502 | 0.00% |
| 2 | 2 | 1.0000 | 0.112203 | 0.112205 | 0.00% |
| 3 | 3 | 1.0000 | 0.0517301 | 0.0517295 | 0.00% |
| 4 | 4 | 1.0000 | 0.0442345 | 0.0442335 | 0.00% |
| 5 | 5 | 1.0000 | 0.0401164 | 0.0401165 | 0.00% |
| 6 | 6 | 1.0000 | 0.0286167 | 0.0286167 | 0.00% |
| 7 | 7 | 1.0000 | 0.0284942 | 0.0284939 | 0.00% |
| 8 | 8 | 1.0000 | 0.0210365 | 0.0210365 | 0.00% |
| 9 | 9 | 1.0000 | 0.0194209 | 0.0194209 | 0.00% |
| 10 | 10 | 1.0000 | 0.0172984 | 0.0172983 | 0.00% |
| 11 | 11 | 1.0000 | 0.014758 | 0.014758 | 0.00% |
| 12 | 12 | 1.0000 | 0.0128942 | 0.0128942 | 0.00% |

Unpaired OpenSees modes: 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24 — extra modes the SAP2000 side does not have in the same range.

Built from all six degrees of freedom instead of the three translations, the worst MAC is 1.0000.

**In one line:** the mode shapes agree to a worst MAC of 1.000, and the paired periods differ by at most 0.00%.

## 3. Static

For displacement the headline is **signed SSE-R² and RMSE**. Squared correlation is kept only as a diagnostic: it cannot distinguish a correct field from one with every sign reversed. For reactions the verdict uses same-support vectors; the largest reaction magnitudes are diagnostic only and cannot prove that load is distributed to the same supports.

### Displacement (`m`)

At every matched joint, in the export's length unit.

| Case | Patterns | SAP2000 peak | OpenSees peak | signed R² | corr | cosine | RMSE | max\|err\| | peak diff |
|---|---|---|---|---|---|---|---|---|---|
| `DEAD` | [1] | 0.0013004 m | 0.0013004 m | 1.00000 | +1.00000 | +1.00000 | 1.92e-09 m | 4.84e-09 m | 0.00% |
| `LIVE` | [2] | 0.003251 m | 0.0032511 m | 1.00000 | +1.00000 | +1.00000 | 1.16e-08 m | 3.03e-08 m | 0.00% |
| `WIND` | [3] | 0.11131 m | 0.11133 m | 1.00000 | +1.00000 | +1.00000 | 6.88e-06 m | 2.00e-05 m | 0.02% |
| `1.2D+1.2L+1.2W` | [1, 2, 3] | 0.13361 m | 0.13364 m | 1.00000 | +1.00000 | +1.00000 | 8.25e-06 m | 2.39e-05 m | 0.02% |
| `1.4D+1.4W` | [1, 3] | 0.15583 m | 0.15586 m | 1.00000 | +1.00000 | +1.00000 | 9.64e-06 m | 2.80e-05 m | 0.02% |
| `1.4D+1.6L` | [1, 2] | 0.0070222 m | 0.0070223 m | 1.00000 | +1.00000 | +1.00000 | 1.80e-08 m | 4.78e-08 m | 0.00% |

The worst single joint is SAP2000 joint **24** (OpenSees node 24) in case `1.4D+1.4W`: SAP2000 (-0.00088096, +0.15581, +0.0015199) against OpenSees (-0.0008815, +0.15583, +0.0015201); 0.15582 m against 0.15584 m — 2.80e-05 m of difference, 0.02% of the SAP2000 peak.

### Reaction (`KN`)

At the restraint and joint-spring supports only, in the export's force unit. A point's reaction is summed over every OpenSees node sitting there: a hinged member can deliver its force through a tie, and a joint spring's ground force is recorded at the fixed ground node co-located with the joint.

| Case | Patterns | SAP2000 peak | OpenSees peak | peak diff | RMS diff |
|---|---|---|---|---|---|
| `DEAD` | [1] | 2.5 KN | 2.5 KN | 0.00% | 0.00% |
| `LIVE` | [2] | 6.25 KN | 6.2501 KN | 0.00% | 0.00% |
| `WIND` | [3] | 32.442 KN | 32.445 KN | 0.01% | 0.01% |
| `1.2D+1.2L+1.2W` | [1, 2, 3] | 44.371 KN | 44.375 KN | 0.01% | 0.01% |
| `1.4D+1.4W` | [1, 3] | 46.995 KN | 46.999 KN | 0.01% | 0.01% |
| `1.4D+1.6L` | [1, 2] | 13.5 KN | 13.5 KN | 0.00% | 0.00% |

The worst single joint is SAP2000 joint **12** (OpenSees node 12) in case `WIND`: SAP2000 (-28.691, -6.6384, -13.584) against OpenSees (-28.694, -6.639, -13.586); 32.431 KN against 32.434 KN — 0.00298 KN of difference, 0.01% of the SAP2000 peak.

#### Reaction per support assembly (the verdict comparison)

Joints SAP2000 ties into one rigid body are compared as one support: their resultant (force, and moment about the group's centroid) is determined, the split between them is not.  A group of one joint is an ordinary support.  SAP2000 writes a rotated joint's numbers in that joint's own axes, so they are turned into the global axes before they are added up. Vector error is the signed-vector distance; cosine must remain non-negative.

| Case | Assembly | SAP2000 ΣF | OpenSees ΣF | magnitude diff | vector error | cosine | ΣM vector error | M cosine |
|---|---|---|---|---|---|---|---|---|
| `DEAD` | joints 1 | 2.5 KN | 2.5 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `DEAD` | joints 6 | 2.5 KN | 2.5 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `DEAD` | joints 7 | 2.5 KN | 2.5 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `DEAD` | joints 12 | 2.5 KN | 2.5 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `LIVE` | joints 1 | 6.25 KN | 6.25 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `LIVE` | joints 6 | 6.25 KN | 6.25 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `LIVE` | joints 7 | 6.25 KN | 6.25 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `LIVE` | joints 12 | 6.25 KN | 6.25 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `WIND` | joints 1 | 32.44 KN | 32.44 KN | 0.01% | 0.01% | +1.00000 | — | — |
| `WIND` | joints 6 | 13.72 KN | 13.72 KN | 0.02% | 0.02% | +1.00000 | — | — |
| `WIND` | joints 7 | 13.7 KN | 13.71 KN | 0.02% | 0.02% | +1.00000 | — | — |
| `WIND` | joints 12 | 32.43 KN | 32.43 KN | 0.01% | 0.01% | +1.00000 | — | — |
| `1.2D+1.2L+1.2W` | joints 1 | 44.37 KN | 44.37 KN | 0.01% | 0.01% | +1.00000 | — | — |
| `1.2D+1.2L+1.2W` | joints 6 | 26.71 KN | 26.72 KN | 0.01% | 0.01% | +1.00000 | — | — |
| `1.2D+1.2L+1.2W` | joints 7 | 6.949 KN | 6.952 KN | 0.04% | 0.05% | +1.00000 | — | — |
| `1.2D+1.2L+1.2W` | joints 12 | 35.8 KN | 35.81 KN | 0.01% | 0.01% | +1.00000 | — | — |
| `1.4D+1.4W` | joints 1 | 46.99 KN | 47 KN | 0.01% | 0.01% | +1.00000 | — | — |
| `1.4D+1.4W` | joints 6 | 22.59 KN | 22.6 KN | 0.02% | 0.02% | +1.00000 | — | — |
| `1.4D+1.4W` | joints 7 | 15.85 KN | 15.85 KN | 0.02% | 0.02% | +1.00000 | — | — |
| `1.4D+1.4W` | joints 12 | 44.05 KN | 44.05 KN | 0.01% | 0.01% | +1.00000 | — | — |
| `1.4D+1.6L` | joints 1 | 13.5 KN | 13.5 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `1.4D+1.6L` | joints 6 | 13.5 KN | 13.5 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `1.4D+1.6L` | joints 7 | 13.5 KN | 13.5 KN | 0.00% | 0.00% | +1.00000 | — | — |
| `1.4D+1.6L` | joints 12 | 13.5 KN | 13.5 KN | 0.00% | 0.00% | +1.00000 | — | — |

#### Reaction equilibrium

| Case | SAP2000 ΣF | OpenSees ΣF | vector error | cosine |
|---|---|---|---|---|
| `DEAD` | (+2.021e-14, +1.5734e-15, +10) KN | (-6.288e-07, -1.7e-07, +10) KN | 0.00% | +1.00000 |
| `LIVE` | (+4.91e-14, +4.0003e-15, +25) KN | (-1.1015e-05, +7e-07, +25) KN | 0.00% | +1.00000 |
| `WIND` | (+3.3396e-13, -20.92, -3.0198e-14) KN | (+0, -20.921, -0.0002) KN | 0.00% | +1.00000 |
| `1.2D+1.2L+1.2W` | (+4.9027e-13, -25.104, +42) KN | (-1.3973e-05, -25.106, +42) KN | 0.00% | +1.00000 |
| `1.4D+1.4W` | (+4.9738e-13, -29.288, +14) KN | (-8.8032e-07, -29.29, +14) KN | 0.00% | +1.00000 |
| `1.4D+1.6L` | (+1.0685e-13, +8.5973e-15, +54) KN | (-1.8505e-05, +8.82e-07, +54) KN | 0.00% | +1.00000 |


## 4. Not evaluated

* **static case Envelope** — the result case is not a static load case or linear-add combination.

## How this was measured

* Joints are matched **by coordinate**, never by label.
* Elements are matched on point identity, so a member split into segments and a member hinged between extra nodes are still recognised as the same load path.
* Modes are paired by MAC, then the paired periods are compared.
* The OpenSees side runs in a **subprocess**, so a model that kills the solver takes only that subprocess with it. The constraint handler used is recorded below, because it can change the answer.
* Tolerances: `Criteria for linear model.md`.

* OpenSees run — 112 nodes, 164 elements, patterns [1, 2, 3]
* OpenSees run — modal 24 mode(s) via constraints(Transformation)
* OpenSees run — static pattern 1 via constraints(Transformation)
* OpenSees run — static pattern 2 via constraints(Transformation)
* OpenSees run — static pattern 3 via constraints(Transformation)
* OpenSees run — static pattern 1 via constraints(Transformation)
* OpenSees run — static pattern 2 via constraints(Transformation)
* OpenSees run — static pattern 3 via constraints(Transformation)
* OpenSees run — static pattern 1 via constraints(Transformation)
* OpenSees run — static pattern 3 via constraints(Transformation)
* OpenSees run — static pattern 1 via constraints(Transformation)
* OpenSees run — static pattern 2 via constraints(Transformation)

## Reproduce this

```bash
cd "4_Evaluation/evaluator"
./evaluate "006(result).s2k" \
           "006(result)_studio_3/_bundle/conversion/006(result)_opensees.py"
```

Every number behind this report is in `006(result)_evaluation.json`.
