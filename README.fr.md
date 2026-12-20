# Créer une lithophanie sphérique

[English](README.md) · [Nederlands](README.nl.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Transformez une photo en deux hémisphères STL monochromes et une bague de raccordement pour une décoration rétroéclairée.

![Aperçu · Créer une lithophanie sphérique](preview.png)

[Utilisez la version 0.1.1 ou ultérieure avec les dépendances mises à jour](https://github.com/omnitechs/spherical-lithophane/releases/latest).

## Premier modèle avec Node.js 24 dans le dossier décompressé

```sh
npm ci
node generate.ts --image sample.png --diameter 80 --out out
```

Orientez `top.stl` avec son attache et `bottom.stl` dôme vers le haut. Retournez le bas au montage. Alignez les deux bords avec `ring.stl`. Vérifiez dimensions et nombre de triangles dans `geometry.json` avant le tranchage.

Choisissez un diamètre de 50 à 120 mm. La paroi de l’image va de 0,8 mm dans les zones claires à 2,8 mm dans les ombres. L’extérieur reste lisse et l’équateur libre pour le montage.

Image pâle ? Vérifiez l’orientation à contre-jour et testez plusieurs épaisseurs avec le même filament blanc. Examinez les ponts et l’ajustement de la bague dans le trancheur. Le paysage est synthétique et l’impression n’a pas été validée physiquement.

## Tests en local

Après installation, lancez les tests à la racine du projet.

```sh
npm test
```

## Origine et documentation

Développé par [OmniTechs](https://omnitechs.nl/fr) aux Pays-Bas. [Consulter le guide](https://omnitechs.nl/fr/imprimer-une-photo-en-3d)

[Versions](https://github.com/omnitechs/spherical-lithophane/releases) · [Contribuer](CONTRIBUTING.md) · [Citer ce logiciel](CITATION.cff) · [Licence MIT](LICENSE)
