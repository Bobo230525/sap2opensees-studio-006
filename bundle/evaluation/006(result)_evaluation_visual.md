# 006(result) — evaluation, visual companion

**Original model** `006(result).s2k`  
**Converted model** `006(result)_opensees.py`  
**Units** `KN, m, C`  
**Written** 2026-11-11 15:45 · all figures come from the extraction in `006(result)_evaluation_data.json`

This is the second output of the evaluator. The first (`006(result)_evaluation_report.md`) states the comparison; this one shows the data behind it — what was extracted from SAP2000, what was extracted from the converted model, and how the two were brought together.

## Geometry — Plan

![plan.png](006(result)_evaluation_figures/geometry/plan.png)

**Geometry comparison — plan (X–Y).** SAP2000 is grey and the converted model is blue. Every edge is drawn; the lines are thin so that a dense mesh still reads as a shape rather than a solid block.

## Geometry — Elevation

![elevation.png](006(result)_evaluation_figures/geometry/elevation.png)

**Geometry comparison — elevation (X–Z).** SAP2000 is grey and the converted model is blue. Every edge is drawn; the lines are thin so that a dense mesh still reads as a shape rather than a solid block.

## Matching — Plan

![plan.png](006(result)_evaluation_figures/matching/plan.png)

**Joint matching.** Green is a SAP2000 joint with an OpenSees node at the same point. Red is a SAP2000 joint with none. Orange is an extra OpenSees node on an existing joint, and purple is a node at a point SAP2000 does not have.

## Matching — Elevation

![elevation.png](006(result)_evaluation_figures/matching/elevation.png)

**Joint matching.** Green is a SAP2000 joint with an OpenSees node at the same point. Red is a SAP2000 joint with none. Orange is an extra OpenSees node on an existing joint, and purple is a node at a point SAP2000 does not have.

## Mode Shape — Periods

![periods.png](006(result)_evaluation_figures/mode_shape/periods.png)

**Modal periods.** The paired periods are shown on a log scale. The percentage above each pair is the relative period difference.

## Mode Shape — Mac Matrix

![mac_matrix.png](006(result)_evaluation_figures/mode_shape/mac_matrix.png)

**MAC matrix.** Each row is a SAP2000 mode and each column an OpenSees mode. A strong cell near 1.0 means the two shapes match.

## Mode Shape — Mode 001 Ops 001

![mode_001_ops_001.png](006(result)_evaluation_figures/mode_shape/mode_001_ops_001.png)

**Mode shape 1 / 1.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 002 Ops 002

![mode_002_ops_002.png](006(result)_evaluation_figures/mode_shape/mode_002_ops_002.png)

**Mode shape 2 / 2.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 003 Ops 003

![mode_003_ops_003.png](006(result)_evaluation_figures/mode_shape/mode_003_ops_003.png)

**Mode shape 3 / 3.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 004 Ops 004

![mode_004_ops_004.png](006(result)_evaluation_figures/mode_shape/mode_004_ops_004.png)

**Mode shape 4 / 4.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 005 Ops 005

![mode_005_ops_005.png](006(result)_evaluation_figures/mode_shape/mode_005_ops_005.png)

**Mode shape 5 / 5.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 006 Ops 006

![mode_006_ops_006.png](006(result)_evaluation_figures/mode_shape/mode_006_ops_006.png)

**Mode shape 6 / 6.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 007 Ops 007

![mode_007_ops_007.png](006(result)_evaluation_figures/mode_shape/mode_007_ops_007.png)

**Mode shape 7 / 7.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 008 Ops 008

![mode_008_ops_008.png](006(result)_evaluation_figures/mode_shape/mode_008_ops_008.png)

**Mode shape 8 / 8.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 009 Ops 009

![mode_009_ops_009.png](006(result)_evaluation_figures/mode_shape/mode_009_ops_009.png)

**Mode shape 9 / 9.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 010 Ops 010

![mode_010_ops_010.png](006(result)_evaluation_figures/mode_shape/mode_010_ops_010.png)

**Mode shape 10 / 10.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 011 Ops 011

![mode_011_ops_011.png](006(result)_evaluation_figures/mode_shape/mode_011_ops_011.png)

**Mode shape 11 / 11.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Mode Shape — Mode 012 Ops 012

![mode_012_ops_012.png](006(result)_evaluation_figures/mode_shape/mode_012_ops_012.png)

**Mode shape 12 / 12.** SAP2000 is red and OpenSees is blue dashed; both are drawn over the grey undeformed members. MAC is 1.0000. Each shape is normalised from its matched joints, and the OpenSees eigenvector is multiplied by −1 when necessary so both shapes animate in the same direction. Non-finite OpenSees values are not drawn and are called out on the figure.

## Static — Displacement Joint By Joint

![displacement_joint_by_joint.png](006(result)_evaluation_figures/static/displacement_joint_by_joint.png)

**Displacement, joint by joint.** Each point is one matched joint. The dashed line means SAP2000 and OpenSees agree exactly. DEAD: signed R² 1.00000, RMSE 1.92e-09 m, max|err| 4.84e-09 m; LIVE: signed R² 1.00000, RMSE 1.16e-08 m, max|err| 3.03e-08 m; WIND: signed R² 1.00000, RMSE 6.88e-06 m, max|err| 2e-05 m; 1.2D+1.2L+1.2W: signed R² 1.00000, RMSE 8.25e-06 m, max|err| 2.39e-05 m; 1.4D+1.4W: signed R² 1.00000, RMSE 9.64e-06 m, max|err| 2.8e-05 m; 1.4D+1.6L: signed R² 1.00000, RMSE 1.8e-08 m, max|err| 4.78e-08 m.

## Static — Displacement Residual Dead

![displacement_residual_DEAD.png](006(result)_evaluation_figures/static/displacement_residual_DEAD.png)

**Vertical residual for case `DEAD`.** This is OpenSees minus SAP2000. A flat line on zero means there is no systematic vertical offset.

## Static — Displacement Difference Map Dead

![displacement_difference_map_DEAD.png](006(result)_evaluation_figures/static/displacement_difference_map_DEAD.png)

**Displacement difference map for case `DEAD`.** Blue means the OpenSees/SAP2000 magnitude ratio is close to one; orange or red marks local differences.

## Static — Displacement Residual Live

![displacement_residual_LIVE.png](006(result)_evaluation_figures/static/displacement_residual_LIVE.png)

**Vertical residual for case `LIVE`.** This is OpenSees minus SAP2000. A flat line on zero means there is no systematic vertical offset.

## Static — Displacement Difference Map Live

![displacement_difference_map_LIVE.png](006(result)_evaluation_figures/static/displacement_difference_map_LIVE.png)

**Displacement difference map for case `LIVE`.** Blue means the OpenSees/SAP2000 magnitude ratio is close to one; orange or red marks local differences.

## Static — Displacement Residual Wind

![displacement_residual_WIND.png](006(result)_evaluation_figures/static/displacement_residual_WIND.png)

**Vertical residual for case `WIND`.** This is OpenSees minus SAP2000. A flat line on zero means there is no systematic vertical offset.

## Static — Displacement Difference Map Wind

![displacement_difference_map_WIND.png](006(result)_evaluation_figures/static/displacement_difference_map_WIND.png)

**Displacement difference map for case `WIND`.** Blue means the OpenSees/SAP2000 magnitude ratio is close to one; orange or red marks local differences.

## Static — Displacement Residual 1.2D 1.2L 1.2W

![displacement_residual_1.2D_1.2L_1.2W.png](006(result)_evaluation_figures/static/displacement_residual_1.2D_1.2L_1.2W.png)

**Vertical residual for case `1.2D+1.2L+1.2W`.** This is OpenSees minus SAP2000. A flat line on zero means there is no systematic vertical offset.

## Static — Displacement Difference Map 1.2D 1.2L 1.2W

![displacement_difference_map_1.2D_1.2L_1.2W.png](006(result)_evaluation_figures/static/displacement_difference_map_1.2D_1.2L_1.2W.png)

**Displacement difference map for case `1.2D+1.2L+1.2W`.** Blue means the OpenSees/SAP2000 magnitude ratio is close to one; orange or red marks local differences.

## Static — Displacement Residual 1.4D 1.4W

![displacement_residual_1.4D_1.4W.png](006(result)_evaluation_figures/static/displacement_residual_1.4D_1.4W.png)

**Vertical residual for case `1.4D+1.4W`.** This is OpenSees minus SAP2000. A flat line on zero means there is no systematic vertical offset.

## Static — Displacement Difference Map 1.4D 1.4W

![displacement_difference_map_1.4D_1.4W.png](006(result)_evaluation_figures/static/displacement_difference_map_1.4D_1.4W.png)

**Displacement difference map for case `1.4D+1.4W`.** Blue means the OpenSees/SAP2000 magnitude ratio is close to one; orange or red marks local differences.

## Static — Displacement Residual 1.4D 1.6L

![displacement_residual_1.4D_1.6L.png](006(result)_evaluation_figures/static/displacement_residual_1.4D_1.6L.png)

**Vertical residual for case `1.4D+1.6L`.** This is OpenSees minus SAP2000. A flat line on zero means there is no systematic vertical offset.

## Static — Displacement Difference Map 1.4D 1.6L

![displacement_difference_map_1.4D_1.6L.png](006(result)_evaluation_figures/static/displacement_difference_map_1.4D_1.6L.png)

**Displacement difference map for case `1.4D+1.6L`.** Blue means the OpenSees/SAP2000 magnitude ratio is close to one; orange or red marks local differences.

## Static — Reactions Dead

![reactions_DEAD.png](006(result)_evaluation_figures/static/reactions_DEAD.png)

**Support reactions for case `DEAD`.** The total vertical reaction is shown in the panel; a model can carry the right total and still distribute it differently between supports.

## Static — Reactions Live

![reactions_LIVE.png](006(result)_evaluation_figures/static/reactions_LIVE.png)

**Support reactions for case `LIVE`.** The total vertical reaction is shown in the panel; a model can carry the right total and still distribute it differently between supports.

## Static — Reactions Wind

![reactions_WIND.png](006(result)_evaluation_figures/static/reactions_WIND.png)

**Support reactions for case `WIND`.** The total vertical reaction is shown in the panel; a model can carry the right total and still distribute it differently between supports.

## Static — Reactions 1.2D 1.2L 1.2W

![reactions_1.2D_1.2L_1.2W.png](006(result)_evaluation_figures/static/reactions_1.2D_1.2L_1.2W.png)

**Support reactions for case `1.2D+1.2L+1.2W`.** The total vertical reaction is shown in the panel; a model can carry the right total and still distribute it differently between supports.

## Static — Reactions 1.4D 1.4W

![reactions_1.4D_1.4W.png](006(result)_evaluation_figures/static/reactions_1.4D_1.4W.png)

**Support reactions for case `1.4D+1.4W`.** The total vertical reaction is shown in the panel; a model can carry the right total and still distribute it differently between supports.

## Static — Reactions 1.4D 1.6L

![reactions_1.4D_1.6L.png](006(result)_evaluation_figures/static/reactions_1.4D_1.6L.png)

**Support reactions for case `1.4D+1.6L`.** The total vertical reaction is shown in the panel; a model can carry the right total and still distribute it differently between supports.

## Static — Deformation Dead Sap

![deformation_DEAD_sap.png](006(result)_evaluation_figures/static/deformation_DEAD_sap.png)

**SAP2000 deformed, case `DEAD`.** Light grey is undeformed. The amplified deformation is shown at 615×; displacements are in `m`.

## Static — Deformation Dead Opensees

![deformation_DEAD_opensees.png](006(result)_evaluation_figures/static/deformation_DEAD_opensees.png)

**OpenSees deformed, case `DEAD`.** Light grey is undeformed. The amplified deformation is shown at 615×; displacements are in `m`.

## Static — Deformation Dead Difference

![deformation_DEAD_difference.png](006(result)_evaluation_figures/static/deformation_DEAD_difference.png)

**Joint-to-joint difference, case `DEAD`.** Red lines join the corresponding deformed SAP2000 and OpenSees positions; the difference is exaggerated a further 8×. The maximum matched-joint difference is **4.84e-09 m**; when the lines are too small to see, the red points still mark the compared joints.

## Static — Deformation Live Sap

![deformation_LIVE_sap.png](006(result)_evaluation_figures/static/deformation_LIVE_sap.png)

**SAP2000 deformed, case `LIVE`.** Light grey is undeformed. The amplified deformation is shown at 246×; displacements are in `m`.

## Static — Deformation Live Opensees

![deformation_LIVE_opensees.png](006(result)_evaluation_figures/static/deformation_LIVE_opensees.png)

**OpenSees deformed, case `LIVE`.** Light grey is undeformed. The amplified deformation is shown at 246×; displacements are in `m`.

## Static — Deformation Live Difference

![deformation_LIVE_difference.png](006(result)_evaluation_figures/static/deformation_LIVE_difference.png)

**Joint-to-joint difference, case `LIVE`.** Red lines join the corresponding deformed SAP2000 and OpenSees positions; the difference is exaggerated a further 8×. The maximum matched-joint difference is **3.03e-08 m**; when the lines are too small to see, the red points still mark the compared joints.

## Static — Deformation Wind Sap

![deformation_WIND_sap.png](006(result)_evaluation_figures/static/deformation_WIND_sap.png)

**SAP2000 deformed, case `WIND`.** Light grey is undeformed. The amplified deformation is shown at 7×; displacements are in `m`.

## Static — Deformation Wind Opensees

![deformation_WIND_opensees.png](006(result)_evaluation_figures/static/deformation_WIND_opensees.png)

**OpenSees deformed, case `WIND`.** Light grey is undeformed. The amplified deformation is shown at 7×; displacements are in `m`.

## Static — Deformation Wind Difference

![deformation_WIND_difference.png](006(result)_evaluation_figures/static/deformation_WIND_difference.png)

**Joint-to-joint difference, case `WIND`.** Red lines join the corresponding deformed SAP2000 and OpenSees positions; the difference is exaggerated a further 8×. The maximum matched-joint difference is **2e-05 m**; when the lines are too small to see, the red points still mark the compared joints.

## Static — Deformation 1.2D 1.2L 1.2W Sap

![deformation_1.2D_1.2L_1.2W_sap.png](006(result)_evaluation_figures/static/deformation_1.2D_1.2L_1.2W_sap.png)

**SAP2000 deformed, case `1.2D+1.2L+1.2W`.** Light grey is undeformed. The amplified deformation is shown at 6×; displacements are in `m`.

## Static — Deformation 1.2D 1.2L 1.2W Opensees

![deformation_1.2D_1.2L_1.2W_opensees.png](006(result)_evaluation_figures/static/deformation_1.2D_1.2L_1.2W_opensees.png)

**OpenSees deformed, case `1.2D+1.2L+1.2W`.** Light grey is undeformed. The amplified deformation is shown at 6×; displacements are in `m`.

## Static — Deformation 1.2D 1.2L 1.2W Difference

![deformation_1.2D_1.2L_1.2W_difference.png](006(result)_evaluation_figures/static/deformation_1.2D_1.2L_1.2W_difference.png)

**Joint-to-joint difference, case `1.2D+1.2L+1.2W`.** Red lines join the corresponding deformed SAP2000 and OpenSees positions; the difference is exaggerated a further 8×. The maximum matched-joint difference is **2.39e-05 m**; when the lines are too small to see, the red points still mark the compared joints.

## Static — Deformation 1.4D 1.4W Sap

![deformation_1.4D_1.4W_sap.png](006(result)_evaluation_figures/static/deformation_1.4D_1.4W_sap.png)

**SAP2000 deformed, case `1.4D+1.4W`.** Light grey is undeformed. The amplified deformation is shown at 5×; displacements are in `m`.

## Static — Deformation 1.4D 1.4W Opensees

![deformation_1.4D_1.4W_opensees.png](006(result)_evaluation_figures/static/deformation_1.4D_1.4W_opensees.png)

**OpenSees deformed, case `1.4D+1.4W`.** Light grey is undeformed. The amplified deformation is shown at 5×; displacements are in `m`.

## Static — Deformation 1.4D 1.4W Difference

![deformation_1.4D_1.4W_difference.png](006(result)_evaluation_figures/static/deformation_1.4D_1.4W_difference.png)

**Joint-to-joint difference, case `1.4D+1.4W`.** Red lines join the corresponding deformed SAP2000 and OpenSees positions; the difference is exaggerated a further 8×. The maximum matched-joint difference is **2.8e-05 m**; when the lines are too small to see, the red points still mark the compared joints.

## Static — Deformation 1.4D 1.6L Sap

![deformation_1.4D_1.6L_sap.png](006(result)_evaluation_figures/static/deformation_1.4D_1.6L_sap.png)

**SAP2000 deformed, case `1.4D+1.6L`.** Light grey is undeformed. The amplified deformation is shown at 114×; displacements are in `m`.

## Static — Deformation 1.4D 1.6L Opensees

![deformation_1.4D_1.6L_opensees.png](006(result)_evaluation_figures/static/deformation_1.4D_1.6L_opensees.png)

**OpenSees deformed, case `1.4D+1.6L`.** Light grey is undeformed. The amplified deformation is shown at 114×; displacements are in `m`.

## Static — Deformation 1.4D 1.6L Difference

![deformation_1.4D_1.6L_difference.png](006(result)_evaluation_figures/static/deformation_1.4D_1.6L_difference.png)

**Joint-to-joint difference, case `1.4D+1.6L`.** Red lines join the corresponding deformed SAP2000 and OpenSees positions; the difference is exaggerated a further 8×. The maximum matched-joint difference is **4.78e-08 m**; when the lines are too small to see, the red points still mark the compared joints.

## Static — Load Total Reaction

![load_total_reaction.png](006(result)_evaluation_figures/static/load_total_reaction.png)

**Total vertical reaction.** For a gravity case this is also the total applied vertical load; the percentage is the SAP2000/OpenSees difference.

## Static — Load Source Table

![load_source_table.png](006(result)_evaluation_figures/static/load_source_table.png)

**Where the load comes from.** `self-weight` is SAP2000's self-weight multiplier and `explicit loads` counts nodal loads written in the export.
