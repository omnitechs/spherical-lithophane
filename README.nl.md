# Bolvormige lithofaan maken

[English](README.md) · [Nederlands](README.nl.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Zet één foto om in twee eenkleurige STL-halfronden en een verbindingsring voor een verlichte hanger.

![Voorbeeld · Bolvormige lithofaan maken](preview.png)

[Gebruik versie 0.1.1 of hoger voor bijgewerkte afhankelijkheden](https://github.com/omnitechs/spherical-lithophane/releases/latest).

## Eerste model met Node.js 24 in de uitgepakte projectmap

```sh
npm ci
node generate.ts --image sample.png --diameter 80 --out out
```

Leg `top.stl` met ophangoog en `bottom.stl` met de bolle kant omhoog. Draai de onderkant om bij montage. Lijn de twee randen uit met `ring.stl`. Controleer maten en aantallen driehoeken in `geometry.json` vóór het slicen.

Kies 50 tot 120 mm diameter. Het beeldvlak varieert van 0,8 mm wanddikte voor licht tot 2,8 mm voor schaduw. De buitenkant blijft glad en de evenaar vrij voor montage.

Is de foto vaag? Controleer de stand tegen het licht. Test enkele diktes met hetzelfde witte filament. Bekijk bruggen en ringpassing in de slicer. Het landschap is synthetisch en de afdruk is niet fysiek gevalideerd.

## Lokaal testen

Voer na de installatie deze opdrachten uit in de hoofdmap van het project.

```sh
npm test
```

## Herkomst en documentatie

Ontwikkeld door [OmniTechs](https://omnitechs.nl/) in Nederland. [Lees de handleiding](https://omnitechs.nl/kennisbank/een-foto-3d-printen-relief-lithofaan-of-een-volledig-model)

[Versies](https://github.com/omnitechs/spherical-lithophane/releases) · [Bijdragen](CONTRIBUTING.md) · [Citeren](CITATION.cff) · [MIT-licentie](LICENSE)
