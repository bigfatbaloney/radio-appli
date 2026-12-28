# Radio Bigfatbaloney

Appli Android (Expo / React Native) pour écouter la webradio, en arrière-plan et sur l'écran verrouillé.

- `App.js` : l'écran
- `useLecteur.js` : lecture et rebranchement après une coupure
- `radio.js` : API AzuraCast et validation des réponses
- `npm test` : tests de `radio.js`

Chaque envoi sur `main` publie un APK d'essai et le paquet `.aab` pour Google Play (voir `play/marche-a-suivre.md`).
L'APK d'essai est signé avec la clé de test d'Expo : il faut le désinstaller avant d'installer la version Play.
