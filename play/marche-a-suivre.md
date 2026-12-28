# Mettre l'appli sur Google Play

0. Mettre `confidentialite-radio.html` en ligne à la racine de bigfatbaloney.ca.
1. Créer le compte développeur personnel sur https://play.google.com/console (25 $ US, pièce d'identité).
2. Créer l'application : « Radio Bigfatbaloney », français (Canada), application, gratuite.
3. Test fermé : téléverser `radio-bigfatbaloney-play.aab` et accepter la signature d'application par Google Play.
4. Inviter au moins 12 testeurs, qui doivent rester inscrits 14 jours de suite.
5. Remplir la fiche avec `fiche.md`, `icone-512.png`, `banniere-1024x500.png` et au moins 2 captures d'écran prises sur ton téléphone.
6. Remplir « Contenu de l'application » :
   - Politique de confidentialité : l'adresse dans `fiche.md`.
   - Publicités : non. (Si la radio diffuse des messages de commanditaires, répondre selon ce cas.)
   - Accès à l'application : tout est accessible sans identifiant.
   - Public cible : 13 ans et plus.
   - Classification du contenu : signaler les paroles crues si certains bands en ont.
   - Services de premier plan : « lecture multimédia ». Google demande une courte vidéo : appuyer sur Écouter, verrouiller l'écran, montrer que ça joue et les commandes.
   - Sécurité des données : l'appli ne collecte rien elle-même, mais le serveur de la radio reçoit l'adresse IP et AzuraCast compte les auditeurs. Vérifier dans AzuraCast ce qui est conservé avant de répondre ; dans le doute, déclarer.
7. Après les 14 jours, demander l'accès à la production.

Avant de rendre l'appli publique : confirmer les droits SOCAN et Ré:Sonne pour l'écoute par appli, et l'accord des bands pour leur nom et leurs images.

## La clé de signature

Elle n'est pas dans ce dépôt (il est public). Garde `cle-televersement.jks` et son mot de passe en lieu sûr.
Pour que GitHub signe les prochaines versions, ajouter dans Settings > Secrets and variables > Actions :
`ANDROID_KEYSTORE_BASE64` (contenu de `cle-base64.txt`) et `ANDROID_KEYSTORE_PASSWORD`.

## Nouvelle version

Augmenter `version` et `versionCode` dans `app.json`, puis pousser sur `main`.
