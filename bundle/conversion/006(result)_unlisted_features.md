# 006(result).s2k — features this model has that the spec does not describe

**Model** `006(result).s2k`  
**Written** 2026-11-11 by the converter

Everything below is in the export but is **not converted**, because no function in the spec describes it. Each one needs a decision: a new function (if it is model definition), a correction to an existing function, or nothing at all (if it only affects design, output or an analysis case).


## 1. Tables this model has that no function reads (0)

None — every model-definition table in this export is covered by a function.


## 2. Keys inside covered tables that no function reads (23)

| Table | Key | Rows | Example values |
|---|---|---|---|
| `CASE - STATIC 1 - LOAD ASSIGNMENTS` | `LoadSF` | 3 | 1 |
| `FRAME SECTION PROPERTIES 01 - GENERAL` | `ConcBeam` | 2 | No |
| `FRAME SECTION PROPERTIES 01 - GENERAL` | `ConcCol` | 2 | No |
| `GROUPS 1 - DEFINITIONS` | `MassWeight` | 1 | Yes |
| `GROUPS 1 - DEFINITIONS` | `Concrete` | 1 | Yes |
| `GROUPS 1 - DEFINITIONS` | `Selection` | 1 | Yes |
| `GROUPS 1 - DEFINITIONS` | `SelDesAlum` | 1 | No |
| `GROUPS 1 - DEFINITIONS` | `ColdFormed` | 1 | Yes |
| `GROUPS 1 - DEFINITIONS` | `Aluminum` | 1 | Yes |
| `GROUPS 1 - DEFINITIONS` | `SelDesSteel` | 1 | No |
| `GROUPS 1 - DEFINITIONS` | `Bridge` | 1 | Yes |
| `GROUPS 1 - DEFINITIONS` | `Stage` | 1 | Yes |
| `GROUPS 1 - DEFINITIONS` | `Steel` | 1 | Yes |
| `GROUPS 1 - DEFINITIONS` | `SelDesCold` | 1 | No |
| `GROUPS 1 - DEFINITIONS` | `SectionCut` | 1 | Yes |
| `JOINT COORDINATES` | `GlobalY` | 24 | 0, 1 |
| `JOINT COORDINATES` | `GlobalZ` | 24 | 0, 3 |
| `MASS SOURCE` | `MassSource` | 1 | MSSSRC1 |
| `MATERIAL PROPERTIES 01 - GENERAL` | `Grade` | 5 | Grade 270 |
| `MATERIAL PROPERTIES 03E - REBAR DATA` | `UseCTDef` | 1 | No |
| `MATERIAL PROPERTIES 06 - DAMPING PARAMETERS` | `HysStiff` | 5 | 0 |
| `MATERIAL PROPERTIES 06 - DAMPING PARAMETERS` | `HysMass` | 5 | 0 |
| `REBAR SIZES` | `RebarID` | 37 | #10, #11, #14 |

## 3. What to do with this

* a table or key that defines something the converted model has to reproduce → it needs a new function in the spec and a tool in the armory;

* something that only affects design checks, output or an analysis case → nothing; the spec does not list those;

* a key that is merely a parameter of a function that already exists → fold it into that function rather than adding a new one.
