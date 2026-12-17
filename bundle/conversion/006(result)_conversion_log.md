# 006(result).s2k — armory conversion log

**Model** `006(result).s2k` — SAP2000 26.3.0, units `KN, m, C`  
**Built from** `006(result)_opensees.py` (the OpenSees script this log belongs to)

**Tools run** 30 — the 29 functions this export uses (out of the 142 in the inventory), plus 1 the export cannot decide. Nothing is missing for this model.


## 1. The pipeline that ran

Order comes from the dependency graph of step 000, so a tool always runs after everything it reads. `level` is the layer in that graph.

| # | Level | Function | Tool | What it converted |
|---|---|---|---|---|
| 1 | 0 | **F01** Global coordinate system | `f01_global_coordinate_system.py` | 1 coordinate system(s): GLOBAL (Cartesian) |
| 2 | 0 | **F03** Cartesian coordinate directions | `f03_cartesian_coordinate_directions.py` | 48 directed load(s), all in GLOBAL |
| 3 | 0 | **F05** Isotropic elastic material constants (E, ν) | `f05_isotropic_elastic_constants.py` | 3 isotropic material(s): 4000Psi, A992Fy50, Bamboo |
| 4 | 0 | **F13** Available and unavailable degrees of freedom | `f13_available_degrees_of_freedom.py` | active DOF UX, UY, UZ, RX, RY, RZ |
| 5 | 0 | **F25** Plane, Asolid and Solid element incompatible bending modes | `f25_incompatible_bending_modes.py` | incompatible modes on 1 solid / 0 area propert(ies), no solid elements in the model |
| 6 | 0 | **F32** Load pattern (named spatial distribution) | `f32_load_pattern.py` | 3 pattern(s): DEAD, LIVE, WIND |
| 7 | 0 | **F52** Frame section geometric properties and section stiffnesses | `f52_frame_section_geometry.py` | 2 section geometry row(s): Bamboo(100/20), FSEC1 |
| 8 | 1 | **F04** Joint (point) objects | `f04_joint_objects.py` | 24 joint(s) -> node tags 1..24 |
| 9 | 1 | **F135** Material strength parameters (yield, ultimate and peak strength) | `f135_material_strength_parameters.py` | strength data for 4 material(s): A992Fy50, 4000Psi, A615Gr60, A416Gr270 |
| 10 | 1 | **F14** Frame section material properties | `f14_frame_section_material.py` | 2 section(s) linked to a material (1 x A992Fy50, 1 x Bamboo) |
| 11 | 1 | **F29** Uniaxial material | `f29_uniaxial_material.py` | 2 uniaxial material(s): A416Gr270, A615Gr60 |
| 12 | 1 | **F06** Mass density (material property) | `f06_mass_density.py` | 5 material(s) with a non-zero mass density |
| 13 | 1 | **F31** Weight density (material property) | `f31_weight_density.py` | 5 material(s) with a non-zero weight density |
| 14 | 1 | **F103** Mass source (three contributions and multiple sources) | `f103_mass_source.py` | mass source MSSSRC1 (Elements=True, Masses=True, Loads=False) |
| 15 | 1 | **F109** Non-prismatic frame sections | `f109_non_prismatic_sections.py` | no non-prismatic section in the library |
| 16 | 1 | **F15** Additional section mass and weight per unit length (mpl, wpl) | `f15_section_mass_per_length.py` | no key in the export - tested against SAP2000's section totals in F17 |
| 17 | 1 | **F87** Insertion points (cardinal point plus joint offsets) | `f87_insertion_points.py` | 76 insertion-point assignment(s); 0 used section(s) with a centroid offset |
| 18 | 2 | **F07** Joint force load (concentrated force and moment at a joint) | `f07_joint_force_load.py` | 48 joint load(s) applied |
| 19 | 2 | **F09** Restraint supports (zero-displacement joint restraints) | `f09_restraint_supports.py` | 4 restrained joint(s) -> 4 joint(s) with a fix |
| 20 | 2 | **F117** Internal shear stress-strain curve (computed from the direct curve) | `f117_internal_shear_curve.py` | 3 material(s) checked; G used directly |
| 21 | 2 | **F136** Coupled nonlinear von Mises material data | `f136_coupled_von_mises.py` | 3 coupled von Mises row(s) on materials no element uses |
| 22 | 2 | **F130** Time-dependent properties (creep, shrinkage, aging, tendon relaxation) | `f130_time_dependent_properties.py` | 1 section(s) with time-dependent data; no staged analysis in the model |
| 23 | 2 | **F78** Nonlinear direct stress-strain curve (tension and compression) | `f78_nonlinear_stress_strain_curve.py` | 1 material(s) with a user curve (3 points) |
| 24 | 2 | **F51** Frame objects | `f51_frame_objects.py` | 76 frame object(s), 1 section(s) in use |
| 25 | 3 | **F79** Hysteresis model for load reversal (Elastic, Kinematic, Takeda) | `f79_hysteresis_model.py` | hysteresis recorded for 5 material(s): A992Fy50=Kinematic, 4000Psi=Takeda, A615Gr60=Kinematic, A416Gr270=Kinematic, Bamboo=Takeda |
| 26 | 3 | **F116** Automatic meshing and handling of intersecting objects | `f116_automatic_meshing.py` | 0 area + 76 frame mesh assignment(s); no joint lies on a meshed frame |
| 27 | 4 | **F36** Object-based model → element-based analysis model | `f36_object_to_element_model.py` | 76 element(s) emitted, 6 transformation(s), local axes from SAP2000's own rule |
| 28 | 5 | **F124** Thermal expansion coefficients and temperature-induced strains | `f124_thermal_expansion.py` | 5 thermal expansion coefficient(s) carried; no temperature load in the model |
| 29 | 5 | **F44** Element self-mass lumped at joints | `f44_element_self_mass_at_joints.py` | 24 joint(s) with a lumped mass, 0.353966 in all |
| 30 | 5 | **F88** End releases | `f88_end_releases.py` | 0 frame(s) with a converted release, 44 hinged at both ends |


## 2. What could not be carried across

Written into the top of the OpenSees script as well.

| Level | Function | Note |
|---|---|---|
| approximation | F44 | 24 joint(s) carry a lumped mass (0.353966 in total). The element's rotational inertia is not lumped (translational mass only), and each element's mass was split equally between its two joints. |
| approximation | F78 | 3 user curve point(s) carried for Bamboo. They are written into the script as a reference block: the frame elements of this model are elastic, so no nonlinear material is emitted and the curve is not called by the analysis. |
| approximation | F88 | 44 frame object(s) are hinged about the same axis at BOTH ends: frame BL1: M3 at both ends; frame BL2: M3 at both ends; frame BL3: M3 at both ends; frame BL4: M3 at both ends; frame BL5: M3 at both ends; frame BR1: M3 at both ends; frame BR2: M3 at both ends; frame BR3: M3 at both ends; frame BR4: M3 at both ends; frame BR5: M3 at both ends; frame CL1: M3 at both ends; frame CL2: M3 at both ends; frame CL3: M3 at both ends; frame CL4: M3 at both ends; frame CL5: M3 at both ends; frame CL6: M3 at both ends; frame CR1: M3 at both ends; frame CR2: M3 at both ends; frame CR3: M3 at both ends; frame CR4: M3 at both ends; frame CR5: M3 at both ends; frame CR6: M3 at both ends; frame CRB: M3 at both ends; frame TL1: M3 at both ends; frame TL2: M3 at both ends; frame TL3: M3 at both ends; frame TL4: M3 at both ends; frame TL5: M3 at both ends; frame TR1: M3 at both ends; frame TR2: M3 at both ends; frame TR3: M3 at both ends; frame TR4: M3 at both ends; frame TR5: M3 at both ends; frame CLB1: M3 at both ends; frame CLB2: M3 at both ends; frame CLB3: M3 at both ends; frame CLB4: M3 at both ends; frame CLB5: M3 at both ends; frame CLB6: M3 at both ends; frame CRB1: M3 at both ends; frame CRB3: M3 at both ends; frame CRB4: M3 at both ends; frame CRB5: M3 at both ends; frame CRB6: M3 at both ends. Such a member carries no bending moment about that axis at either end, and it keeps its other bending axis and its torsion, so it is not a truss and OpenSees' element release option (which reaches the i end alone) cannot state it. Each one is therefore emitted as a true two-ended hinge: the element sits between two extra nodes and each of those is tied to its joint on the five DOF that are not released, so the released direction carries no moment at either end. |
| checked | F03 | all 48 directed load(s) name CoordSys=GLOBAL, which is the global Cartesian system, so X/Y/Z and Gravity map straight onto OpenSees' global axes and the loads keep the direction SAP2000 applied. Checked, nothing to convert. |
| carried | F01 | GLOBAL is a plain Cartesian system at the origin, so every joint coordinate in the export is already an OpenSees coordinate. |
| carried | F05 | 3 isotropic material(s) converted to ElasticIsotropic (4000Psi, A992Fy50, Bamboo); G12 is kept as well because OpenSees' elastic frame elements want G, not ν. |
| carried | F05 | A416Gr270, A615Gr60 are uniaxial (no U12/G12 in the export) - they are converted by F29 instead. |
| carried | F06 | mass density carried for 5 material(s); it reaches the model through the material definitions and, for element self-mass, through F44. |
| carried | F07 | 48 joint load(s) applied as nodal loads in their pattern: 1 (F3=-0.5); 1 (F3=-1.25); 1 (F2=0.55); 2 (F3=-1); 2 (F3=-2.5); 2 (F2=1.31) …. F1/F2/F3 and M1/M2/M3 are the global axes here, which is OpenSees' own load order. |
| carried | F09 | 4 restrained joint(s) converted; all six DOF are active. |
| carried | F103 | mass source MSSSRC1: Elements=Yes, Masses=Yes, Loads=No - so only the element self-mass is converted. |
| carried | F116 | 76 frame(s) carry auto meshing (46, 47, 48, 49, 50); no joint lies on any of them, so they are emitted as single elements. |
| carried | F117 | the internal shear curve is replaced by the elastic shear modulus: 4000Psi: G12=1.036e+07 vs E/(2(1+ν))=1.036e+07; A992Fy50: G12=7.69e+07 vs E/(2(1+ν))=7.69e+07; Bamboo: G12=1.894e+06 vs E/(2(1+ν))=1.894e+06. The two agree to 0 %, so for an elastic model the substitution is exact. |
| carried | F124 | the export writes the material heat-transfer table (`MATERIAL PROPERTIES 07 - THERMAL PROPERTIES`) for 5 material(s) and every value is zero (HeatCap, CondK11..CondK33). That table is a material's heat-transfer data, not a temperature load: only a heat-transfer analysis reads it, so nothing is missing from the converted model (see solution/J21). |
| carried | F135 | strength read for A992Fy50 (Fy=344738, Fu=448159), 4000Psi (Fc=27579, eFc=27579), A615Gr60 (Fy=413685, Fu=620528, EffFy=455054, EffFu=682581), A416Gr270 (Fy=1.68991e+06, Fu=1.86158e+06) |
| carried | F15 | the export writes no `mpl`/`wpl` key, so additional section mass cannot be read directly. It is tested instead: the section totals SAP2000 reports are compared with area x density x length in F17, and any difference is the extra mass. |
| carried | F25 | the incompatible-mode flag is set on solid propert(ies) Solid1, but this export has no `CONNECTIVITY - SOLID` table, so no element uses them. Nothing is emitted for it. |
| carried | F29 | A416Gr270, A615Gr60 converted to uniaxialMaterial Elastic (strength data present in MATERIAL PROPERTIES 03E - REBAR DATA, MATERIAL PROPERTIES 03F - TENDON DATA). |
| carried | F29 | A416Gr270, A615Gr60 are defined but no section uses them; they are emitted anyway so the model keeps its material library. |
| carried | F31 | weight density carried for 5 material(s), but no pattern has SelfWtMult > 0, so nothing is loaded from it in this model. |
| carried | F32 | 3 load pattern(s) defined (DEAD, LIVE, WIND); every pattern has SelfWtMult = 0, so no self-weight load is generated |
| carried | F36 | every element's length recomputed from the joint coordinates matches the length SAP2000 wrote, so the joints were read correctly. |
| carried | F36 | 12 member(s) are vertical (CL1, CL2, CL3, CL4, CL5, CL6, CR1, CR2…). For those SAP2000's default local 2 axis is horizontal along the global +X direction, not vertical - the manual's rule for a vertical member - and each got the transformation that reproduces it. |
| carried | F36 | shear deformation is carried: the section(s) in use with a shear area (Bamboo(100/20) (AS2=0.00261586, AS3=0.00261586)) are emitted as ElasticTimoshenkoBeam with SAP2000's own AS2/AS3, so the member's shear stiffness is the one SAP2000 used (the Euler element would make it 1 + 12EI/(G·AS·L²) times too stiff - up to 24x on a stocky wall pier). A member whose release can only be written on the Euler element stays Euler (ElasticTimoshenkoBeam has no release options); its comment says so. |
| carried | F44 | mass checked against the section mass SAP2000 reports (Bamboo(100/20): converted 0.353966 vs SAP2000 0.353966). Every section agrees, so the density, area and mass modifier were read correctly. |
| carried | F51 | 76 frame object(s) read; sections in use: Bamboo(100/20). |
| carried | F52 | 2 section(s) read from their derived properties (1 I/Wide Flange, 1 Pipe); the parametric shape is not re-derived, so an edited section is carried exactly as analysed. |
| carried | F79 | A992Fy50: SSHysType=Kinematic -> a kinematic-hardening law (Steel01 / Hardening) |
| carried | F79 | 4000Psi: SSHysType=Takeda -> no direct OpenSees equivalent - a pinching law would have to be fitted |
| carried | F79 | A615Gr60: SSHysType=Kinematic -> a kinematic-hardening law (Steel01 / Hardening) |
| carried | F79 | A416Gr270: SSHysType=Kinematic -> a kinematic-hardening law (Steel01 / Hardening) |
| carried | F79 | Bamboo: SSHysType=Takeda -> no direct OpenSees equivalent - a pinching law would have to be fitted |
| carried | F87 | 76 frame(s) carry an insertion-point assignment, and every one of them names cardinal point 10 (the centroid), so the member line the converted elements sit on is already the section's centroid line - there is no offset to convert. |
| not in the model | F109 | every frame section in the library is prismatic, so no member is idealised this way. |
| not in the model | F124 | the model has no temperature load, so the thermal expansion coefficients it carries (4000Psi=9.9e-06, A416Gr270=1.17e-05, A615Gr60=1.17e-05, A992Fy50=1.17e-05, Bamboo=1.17e-05) have no effect on the analysis. There is nothing to convert. |
| not in the model | F130 | effective member sizes are carried (FSEC1=0.0100235 (Auto)), but creep, shrinkage, aging and tendon relaxation only act in a staged-construction analysis and this model has none. They cannot affect the converted model, so there is nothing to convert. |
| not in the model | F135 | no strength data for Bamboo - a nonlinear material cannot be built for them from this export. |
| not in the model | F136 | the coupled von Mises data sits on A416Gr270, A615Gr60, A992Fy50, but no element in this model uses those materials (the elements use Bamboo), so it cannot affect the converted model. Nothing to convert. |
| not in the model | F88 | the export has no row in FRAME RELEASE ASSIGNMENTS 1 - GENERAL. |


## 3. The model that came out

* nodes: 112 total (112 joints from the export, 0 offset node(s) invented for rigid end offsets, 0 master node(s) invented for constraints)
* elements: 76 frame, 0 offset link, 0 shell, 0 link
* definitions: 2 frame section(s), 0 shell section(s), 5 isotropic and 2 uniaxial material(s), 6 geometric transformation(s)
* constraints: 0 rigid link(s) over 0 body constraint group(s), 0 diaphragm(s)
* boundary: 4 restrained joint(s), 24 joint(s) with lumped mass
* loads: 3 load pattern(s), DEAD with 12 nodal load(s), LIVE with 12 nodal load(s), WIND with 24 nodal load(s)
