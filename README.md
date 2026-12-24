# chaabane_robot_3eme

Extension MakeCode en français pour le robot K-bit (Keyestudio KS0426) et la carte micro:bit. Version 3e : les capteurs donnent une valeur, et l'élève écrit lui-même ses conditions.

## Les blocs

| Bloc | Valeurs |
| --- | --- |
| capteur de ligne gauche / droit = 0 / 1 | condition : vrai ou faux |
| capteur infrarouge gauche / droit | 0 ou 1 |
| capteur à ultrasons : distance (cm) | de 0 à 400 (400 = rien détecté) |
| capteur de luminosité | de 0 à 1023 |
| télécommande : numéro reçu | le numéro de la touche appuyée, 0 si aucune |
| moteur gauche / droit avance / recule | 0 à 100 % (0 = arrêt) |
| LED rouge, vert, bleu | trois valeurs de 0 à 255 (0, 0, 0 = éteint) |

Quand la télécommande est utilisée, le capteur à ultrasons mesure seulement jusqu'à 1 m (il donne 400 au-delà).

## Installer

Dans MakeCode, cliquer sur **Extensions** et coller l'adresse de ce dépôt.

## Si la gauche et la droite sont inversées

Échanger `P13` et `P12` en haut de `main.ts`, dans la partie « RÉGLAGES ».

Le capteur infrarouge droit et le bouton B utilisent la même broche (P11) : ne pas utiliser les deux dans le même programme.

## Cartes prises en charge

* for PXT/microbit

## Licence

MIT
