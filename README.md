# Spherical lithophane generator

[English](README.md) · [Nederlands](README.nl.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Turn one photo into two monochrome STL hemispheres and a joining ring for a backlit ornament.

![Model preview: 01   /   HANGER, 02   /   BASE, 03   /   RING](preview.png)

Use [version 0.1.1 or later](https://github.com/omnitechs/spherical-lithophane/releases/latest) for updated dependencies.

## Make your first model

Use Node.js 24. Run in the extracted project directory.

```sh
npm ci
node generate.ts --image sample.png --diameter 80 --out out
```

## Reading the output

| File | Placement |
|---|---|
| top.stl | Dome up, with an integrated hanger |
| bottom.stl | Dome up, invert during assembly |
| ring.stl | Align the two socket bands |
| geometry.json | Check dimensions and triangle counts before slicing |

Use a diameter between 50 and 120 mm. The front window encodes brightness as wall thickness from 0.8 mm for highlights to 2.8 mm for shadows. The outer sphere stays smooth. The equator stays plain for assembly.

**Why is my photo faint?** Check the orientation against a light source, then try a small thickness test with the same white filament. Review bridging and ring fit in your slicer. No physical print is certified here. The included landscape is a synthetic input.

## Test locally

Run from the repository root after installing the dependencies above.

```sh
npm test
```

## Source and further reading

Built by [OmniTechs](https://omnitechs.nl/) in the Netherlands. [Read the workshop guide on photo relief and lithophanes](https://omnitechs.nl/en/knowledge-base/3d-print-a-photo-relief-lithophane-or-model).

[Download a release](https://github.com/omnitechs/spherical-lithophane/releases) · [Contribute](CONTRIBUTING.md) · [Cite this software](CITATION.cff) · [MIT license](LICENSE)
