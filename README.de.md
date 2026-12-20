# Kugelförmige Lithophanie erstellen

[English](README.md) · [Nederlands](README.nl.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Erzeuge aus einem Foto zwei einfarbige STL-Halbkugeln und einen Verbindungsring für einen von innen beleuchteten Anhänger.

![Vorschau · Kugelförmige Lithophanie erstellen](preview.png)

[Verwende Version 0.1.1 oder neuer mit aktualisierten Abhängigkeiten](https://github.com/omnitechs/spherical-lithophane/releases/latest).

## Erstes Modell mit Node.js 24 im entpackten Projektordner

```sh
npm ci
node generate.ts --image sample.png --diameter 80 --out out
```

Lege `top.stl` mit Öse und `bottom.stl` mit der Wölbung nach oben. Drehe die Unterseite beim Zusammenbau um. Richte beide Ränder mit `ring.stl` aus. Prüfe Maße und Dreieckszahlen in `geometry.json` vor dem Slicen.

Wähle 50 bis 120 mm Durchmesser. Die Wand im Bildbereich reicht von 0,8 mm für helle bis 2,8 mm für dunkle Stellen. Die Kugel bleibt außen glatt und der Äquator für die Montage frei.

Ist das Bild blass? Prüfe die Ausrichtung im Gegenlicht. Teste Wandstärken mit demselben weißen Filament. Prüfe Brücken und Ringpassung im Slicer. Die Landschaft ist synthetisch. Der Druck ist nicht praktisch validiert.

## Lokal testen

Führe die Tests nach der Installation im Projektverzeichnis aus.

```sh
npm test
```

## Herkunft und Dokumentation

Entwickelt von [OmniTechs](https://omnitechs.nl/de) in den Niederlanden. [Zum Leitfaden](https://omnitechs.nl/de/foto-3d-drucken-relief-lithophanie-oder-vollstaendiges-modell)

[Versionen](https://github.com/omnitechs/spherical-lithophane/releases) · [Mitmachen](CONTRIBUTING.md) · [Zitieren](CITATION.cff) · [MIT-Lizenz](LICENSE)
