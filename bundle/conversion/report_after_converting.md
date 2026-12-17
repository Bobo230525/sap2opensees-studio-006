# 006(result).s2k — report after converting

**SAP2000 model** `006(result).s2k` (26.3.0, units `KN, m, C`)  
**Converted to** `006(result)_opensees.py`  
**Written** 2026-11-11 by the armory pipeline

**Does the converted model run?** it builds and solves (static and, where the model has mass, an eigen analysis).

**Is the converted model linear?** yes - every element emitted here is elastic, and the export's cases are all linear (LinModal, LinStatic), which is what the converted model does.


> **Act on this first.** **3** to check — see section 3 below.


## Summary

| | Category | Entries | What it means |
|---|---|---|---|
| **ACTION** | 1. ⚠ Needs your judgement | 0 | The converter found something it cannot decide, and the converted model depends on it. |
| **ACTION** | 2. ⛔ Not convertible | 0 | The model uses the function, but it cannot be carried across to OpenSees — so this part of the model is **missing** from the converted file. A function whose data is not in the model is not listed at all — it is skipped. |
| **ACTION** | 3. ◐ Check before trusting | 3 | In the converted model, but not exactly as SAP2000 had it. Compare this against SAP2000 before you trust results that depend on it. |
| — | 4. ℹ Out of scope | 0 | Real data, but it belongs to an analysis case rather than to the model, so the conversion was never going to carry it. |
| — | 5. ✓ Nothing to do | 1 | A doubt that was tested and answered. |

Sections 1–3 are the ones to work through; 4 and 5 are there so you can see they were considered.


## 3. ◐ Check before trusting **← action required**

In the converted model, but not exactly as SAP2000 had it. Compare this against SAP2000 before you trust results that depend on it.

| # | Function | What the issue is | What it means for the model | What to do |
|---|---|---|---|---|
| 1 | **F78** Nonlinear direct stress-strain curve (tension and compression) | 3 user curve point(s) carried for Bamboo. They are written into the script as a reference block: the frame elements of this model are elastic, so no nonlinear material is emitted and the curve is not called by the analysis. | converted, with the idealisation stated in the note | Check this against SAP2000 before trusting the results, and record the idealisation in the verification report. |
| 2 | **F44** Element self-mass lumped at joints | 24 joint(s) carry a lumped mass (0.353966 in total). The element's rotational inertia is not lumped (translational mass only), and each element's mass was split equally between its two joints. | converted, with the idealisation stated in the note | Check this against SAP2000 before trusting the results, and record the idealisation in the verification report. |
| 3 | **F88** End releases | 44 frame object(s) are hinged about the same axis at BOTH ends: frame BL1: M3 at both ends; frame BL2: M3 at both ends; frame BL3: M3 at both ends; frame BL4: M3 at both ends; frame BL5: M3 at both ends; frame BR1: M3 at both ends; frame BR2: M3 at both ends; frame BR3: M3 at both ends; frame BR4: M3 at both ends; frame BR5: M3 at both ends; frame CL1: M3 at both ends; frame CL2: M3 at both ends; frame CL3: M3 at both ends; frame CL4: M3 at both ends; frame CL5: M3 at both ends; frame CL6: M3 at both ends; frame CR1: M3 at both ends; frame CR2: M3 at both ends; frame CR3: M3 at both ends; frame CR4: M3 at both ends; frame CR5: M3 at both ends; frame CR6: M3 at both ends; frame CRB: M3 at both ends; frame TL1: M3 at both ends; frame TL2: M3 at both ends; frame TL3: M3 at both ends; frame TL4: M3 at both ends; frame TL5: M3 at both ends; frame TR1: M3 at both ends; frame TR2: M3 at both ends; frame TR3: M3 at both ends; frame TR4: M3 at both ends; frame TR5: M3 at both ends; frame CLB1: M3 at both ends; frame CLB2: M3 at both ends; frame CLB3: M3 at both ends; frame CLB4: M3 at both ends; frame CLB5: M3 at both ends; frame CLB6: M3 at both ends; frame CRB1: M3 at both ends; frame CRB3: M3 at both ends; frame CRB4: M3 at both ends; frame CRB5: M3 at both ends; frame CRB6: M3 at both ends. Such a member carries no bending moment about that axis at either end, and it keeps its other bending axis and its torsion, so it is not a truss and OpenSees' element release option (which reaches the i end alone) cannot state it. Each one is therefore emitted as a true two-ended hinge: the element sits between two extra nodes and each of those is tied to its joint on the five DOF that are not released, so the released direction carries no moment at either end. | converted, with the idealisation stated in the note | Check this against SAP2000 before trusting the results, and record the idealisation in the verification report. |


## 5. ✓ Nothing to do

A doubt that was tested and answered.

| # | Function | What the issue is | What it means for the model | What to do |
|---|---|---|---|---|
| 1 | **F03** Cartesian coordinate directions | all 48 directed load(s) name CoordSys=GLOBAL, which is the global Cartesian system, so X/Y/Z and Gravity map straight onto OpenSees' global axes and the loads keep the direction SAP2000 applied. Checked, nothing to convert. | nothing is missing because of it | No action. |


## How to read this against the other files

| File | What it holds |
|---|---|
| `006(result)_opensees.py` | the converted model; sections 1-5 above also appear in its header as `# [Fx · category]` comments |
| `006(result)_conversion_log.md` | which tool ran for which function, and *every* note including the routine ones |
| `006(result)_functions_and_dependency_graph.md` | which functions the export uses and in what order they were converted |
| `006(result)_unlisted_features.md` | parts of the model the converter does not know about — **not converted**; each one needs a decision |
