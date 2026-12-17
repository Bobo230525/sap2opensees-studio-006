# SAP2OpenSees Studio — 006(result)

Public, read-only browser viewer for the SAP2000-to-OpenSees conversion and
evaluation result `006(result)`.

## Published site

https://bobo230525.github.io/sap2opensees-studio-006/

![Permanent QR code](qr-code.png)

The same QR code is also available as a scalable vector at
[`qr-code.svg`](qr-code.svg).

The viewer includes:

- the conversion and evaluation overview;
- interactive undeformed geometry;
- MAC-paired mode-shape comparisons;
- static displacement and reaction comparisons;
- saved evaluator figures;
- conversion and evaluation reports; and
- downloadable converter outputs.

## Local preview

Run a static file server from this directory:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

The original input `.s2k` file and local Python application are not included in
this public deployment. Local workstation paths were removed from the published
bundle.
