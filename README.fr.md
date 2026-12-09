<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
    <img src="docs/assets/readme-header-light.svg" alt="System Design Coach. Dessinez le système, Claude le corrige." width="640">
  </picture>
</p>

<p align="center">
  <a href="SKILL.md"><img alt="Claude Code skill" src="https://img.shields.io/badge/claude_code-skill-FFC94D?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="scripts/server.py"><img alt="Python 3.8+" src="https://img.shields.io/badge/python-3.8+-3A78FF?style=for-the-badge&logo=python&logoColor=white&labelColor=0B0B0C"></a>
  <a href="#development"><img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-3DDC97?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="assets/board/"><img alt="No build step" src="https://img.shields.io/badge/build_step-none-FF5A5F?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8FA6C1?style=for-the-badge&labelColor=0B0B0C"></a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <b>Français</b> · <a href="README.es.md">Español</a> · <a href="README.hi.md">हिन्दी</a></p>

# System Design Coach

**Un coach de conception de systèmes avec un tableau blanc en direct, sous forme de skill Claude Code.**

Vous dessinez une architecture dans un canevas du navigateur. Claude la lit comme du JSON structuré, la passe en revue selon une grille d'évaluation et écrit ses retours directement sur le tableau : des commentaires épinglés aux composants, des cercles au stylo rouge sur les problèmes, une note de 1 à 4 par critère, et des modifications suggérées que vous pouvez prévisualiser (en vert ce qui est ajouté, en rouge ce qui est retiré) puis appliquer en un clic, avec annulation possible.

**Dessinez d'abord, demandez ensuite.** Le coach évalue ce qui est sur le tableau, pas ce que vous aviez en tête. Il est donc le plus utile quand vous vous engagez sur une conception et la laissez corriger : plus vous en mettez (estimations, API, modèle de données), plus la revue est précise.

[Démarrage rapide](#quick-start) · [L'idée](#the-idea) · [Le tableau](#the-board) · [Fonctionnement](#how-it-works) ·
[Banque d'exercices](#problem-bank) · [Sécurité](#security) · [Feuille de route](#roadmap) · [Journal des modifications](CHANGELOG.md)

> Version préliminaire. **Le tableau tourne en local** sur `127.0.0.1` et enregistre chaque séance en JSON brut dans
> `~/.system-design-coach/`. Le tableau, la banque d'exercices et le format des revues vont encore évoluer.

<p align="center">
  <img src="docs/assets/board-review.png" width="900" alt="Le tableau en thème blueprint avec la conception d'un raccourcisseur d'URL en cours de revue. La base de données des liens porte un cercle rouge et un badge de problème, un cache Redis suggéré est prévisualisé en vert avec un contour pointillé, le lien direct supprimé vers la base est affiché en rouge, et le panneau du coach à droite montre la revue, la prochaine étape et une grille de notes sur cinq lignes.">
  <br>
  <sub>Une revue en cours : une correction en rouge, une question, deux bons choix, une grille de notes et un cache suggéré en prévisualisation.</sub>
</p>

<a id="news"></a>
## Actualités

- **[2026.12]** Première version publique : modes apprentissage et entretien, corrections au stylo rouge, modifications suggérées en un clic et vue cloud.

<a id="install"></a>
## Installation

Il fonctionne partout où tourne Claude Code (**macOS, Linux et Windows**). Il vous faut [Claude Code](https://claude.com/claude-code),
Python 3.8 ou plus récent, et un navigateur. Le skill n'utilise que la bibliothèque standard de Python : pas de npm, pas d'étape de build.

Clonez-le dans le dossier des skills de Claude Code :

```bash
git clone https://github.com/kb019/system-design-coach.git ~/.claude/skills/system-design-coach
```

Pour le mettre à jour plus tard :

```bash
git -C ~/.claude/skills/system-design-coach pull
```

<a id="uninstall"></a>
### Désinstallation

Demandez à Claude de **« désinstaller le system design coach »**. Il vous demande si vous voulez garder ou supprimer vos
séances et votre progression, puis arrête tout tableau en cours et retire le skill. Vous pouvez aussi le lancer vous-même :

```bash
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py                    # vous pose la question
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py --delete-sessions  # ou --keep-sessions
```

Les séances sont dans `~/.system-design-coach/`, en dehors du dossier du skill : supprimer le dossier du skill à la main
les conserve. Si vous avez installé le skill avec un lien au lieu de le cloner, la désinstallation ne retire que le lien.

<a id="quick-start"></a>
## Démarrage rapide

<a id="start-a-session"></a>
### Lancer une séance

Lancez Claude Code n'importe où et demandez :

```text
> fais-moi passer un entretien blanc de conception de systèmes
> je veux m'entraîner à concevoir un raccourcisseur d'URL, niveau intermédiaire
> relis l'architecture que je vais dessiner pour notre service de notifications
```

Claude choisit avec vous un exercice, un niveau (de junior à staff) et un mode, ouvre le tableau sur `http://127.0.0.1:8765`,
puis attend. Si vous vous êtes déjà entraîné, il lit votre progression et vous oriente vers vos points faibles.

<a id="draw-and-submit"></a>
### Dessiner et soumettre

Faites glisser un composant depuis la barre du bas (ou double-cliquez sur le tableau), tirez depuis le point jaune sur le
bord droit d'un composant pour le relier, et double-cliquez pour le renommer. Notez les exigences, les estimations, l'API
et le modèle de données dans l'onglet **Notes**. Puis appuyez sur l'un des trois boutons :

| Bouton | Ce que vous obtenez |
|---|---|
| **Hint** (indice) | Un coup de pouce, selon l'échelle d'indices. Ni notes ni réponses. |
| **Request review** (demander une revue) | Commentaires, corrections en rouge, notes et modifications suggérées pour l'étape où vous en êtes. |
| **Finish** (terminer) | La grille de notes finale, vos points forts, les trois choses à travailler en priorité et un schéma de référence. |

Vous pouvez poser une question dans la zone de message à côté des boutons, ou parler à Claude dans le terminal comme d'habitude.

<a id="the-idea"></a>
## L'idée

S'entraîner à la conception de systèmes, c'est souvent lire un article ou passer un entretien blanc en visio, où les retours
arrivent après coup sous forme d'un paragraphe. Une revue au tableau blanc avec un ingénieur senior fonctionne mieux : il
pointe la boîte qui ne va pas, demande pourquoi elle est là et dessine la correction à côté de la vôtre. **Ce skill fait
cette revue.** Claude lit votre schéma comme des données plutôt que comme une image : chaque commentaire est attaché à un
vrai composant ou à une vraie connexion, et chaque correction est une modification de votre schéma que vous pouvez
prévisualiser, appliquer ou ignorer.

| | Entraînement classique | System Design Coach |
|---|---|---|
| Où vont les retours | un paragraphe à la fin | épinglés au composant concerné, avec un cercle rouge sur les problèmes |
| Corrections | « tu devrais ajouter une file » | une modification prévisualisée (vert ajouté, rouge retiré), appliquée en un clic et annulable |
| Notation | une impression | de 1 à 4 sur huit critères, avec ce que représente chaque note |
| Style de coaching | un seul style | **apprentissage** questionne avant d'expliquer et donne des indices ; **entretien** creuse comme un recruteur et garde ses suggestions pour la fin |
| Dans la durée | on repart de zéro à chaque fois | `progress.md` garde vos notes et vos points faibles, et la séance suivante les cible |

<a id="the-board"></a>
## Le tableau

Le tableau est conçu pour ressembler à un dessin technique plutôt qu'à un éditeur de diagrammes générique : un thème
**blueprint** bleu de dessinateur avec une grille qu'on déplace et zoome, des tuiles blanches avec des icônes au trait, et
des connexions courbes, les asynchrones s'animant en pointillés. Le jaune marque la sélection, le rouge les corrections.

<p align="center">
  <img src="docs/assets/board-paper.png" width="900" alt="La même conception dans le thème clair paper, avec l'onglet Brief ouvert : l'énoncé, ce que le système doit faire, avec quelle qualité, l'échelle, ce qui est hors sujet et la liste des étapes de l'entretien.">
  <br>
  <sub>Le thème paper, avec l'énoncé et la liste des étapes de l'entretien.</sub>
</p>

- **Cartouche.** Projet, révision, date, chronomètre, relecteur et statut (Draft, In review, Redlined, Approved), comme
  sur un plan d'ingénieur.
- **Barre de composants.** 18 types : client, mobile, DNS, CDN, répartiteur de charge, passerelle d'API, service, worker,
  cron, cache, SQL, NoSQL, stockage d'objets, recherche, file, flux, service externe et note.
- **Panneau du coach.** **Brief** (l'énoncé, avec la liste des étapes de l'entretien), **Notes**, **Selected** (sélection),
  **Coach** (les retours) et, quand vous le demandez, **Cloud**.
- **Accessibilité.** Focus clavier partout, zones tactiles de 44 px, et aucune animation quand `prefers-reduced-motion` est activé.

<a id="cloud-view"></a>
### Vue cloud

<p align="center">
  <img src="docs/assets/board-cloud.png" width="900" alt="La conception basculée sur AWS : chaque composant prend le nom de son service AWS, comme Application Load Balancer, ECS Fargate, Aurora PostgreSQL, SQS et Lambda, avec le nom d'origine en dessous. L'onglet Cloud compare les estimations mensuelles d'AWS, Google Cloud et Azure, liste le coût de chaque service et montre une correction en rouge sur Aurora.">
  <br>
  <sub>La même conception sur AWS, comparée à Google Cloud et Azure.</sub>
</p>

Demandez comment la conception tournerait sur AWS, Google Cloud ou Azure, et un sélecteur apparaît au-dessus du tableau.
Chaque composant prend le nom du service managé de ce cloud, avec des coûts mensuels approximatifs, des barres de
comparaison et des corrections propres à chaque cloud. Claude peut aussi écrire un premier code d'infrastructure
(Terraform par défaut) dans votre dépôt. **Il ne crée jamais de ressources cloud sans que vous le lui demandiez.**

<a id="how-it-works"></a>
## Fonctionnement

```text
 browser canvas ──autosave──▶ draft.json
       │                                       wait_for_submission.py
       └──Hint / Review / Finish──▶ submission.json ─────────────▶ Claude reads the diagram as text
                                                                         │
       canvas polls every 2 s ◀────────── review.json ◀──validate── Claude writes the review
```

`scripts/server.py` sert le canevas et une petite API JSON sur `127.0.0.1`. Chaque séance est un dossier de fichiers JSON
bruts dans `~/.system-design-coach/<date>-<nom>/` : vous pouvez tout lire, comparer ou garder.

| Fichier | Écrit par | Contenu |
|---|---|---|
| `problem.json` | Claude | l'énoncé : exigences, échelle, durée |
| `draft.json` | le canevas | votre travail en cours, enregistré automatiquement |
| `submission.json` | le canevas | chaque Hint, Review ou Finish, versionné, toutes les versions étant gardées dans `history/` |
| `review.json` | Claude | annotations, notes, modifications suggérées et, à la fin, un schéma de référence |
| `cloud.json` | Claude | facultatif : correspondance des services par cloud, coûts et annotations |
| `progress.md` | Claude | après Finish : les notes de la séance, les points faibles et quoi travailler ensuite |

Avant la revue, `wait_for_submission.py` lance des vérifications heuristiques rapides : composants isolés, clients qui
parlent directement à une base de données, composants inaccessibles, et bases sans réplication mentionnée. Claude les
traite comme des pistes à vérifier, pas comme des conclusions. Une fois la revue écrite, `validate_review.py` vérifie
chaque identifiant, gravité, note et opération de modification avant que le tableau ne l'affiche.

<a id="rubric"></a>
### Grille d'évaluation

Chaque revue note huit critères de 1 (absent) à 4 (excellent) : exigences et périmètre, estimations, API et modèle de
données, architecture d'ensemble, passage à l'échelle, fiabilité, données et cohérence, et compromis et communication.
Les attentes suivent votre niveau : un junior doit avoir un chemin de bout en bout qui fonctionne, alors qu'on attend d'un
senior qu'il traite les goulots d'étranglement, les modes de défaillance et les choix de cohérence. La grille complète,
les erreurs courantes et l'échelle d'indices sont dans [references/rubric.md](references/rubric.md).

<a id="problem-bank"></a>
## Banque d'exercices

| Exercice | Niveau |
|---|---|
| Raccourcisseur d'URL | junior, intermédiaire |
| Limiteur de débit | intermédiaire |
| Système de notifications | intermédiaire |
| Saisie prédictive / autocomplétion | intermédiaire |
| Chat / messagerie | intermédiaire, senior |
| Fil d'actualité | intermédiaire, senior |
| Robot d'indexation web | intermédiaire, senior |
| Réservation de billets / d'hôtels | intermédiaire, senior |
| Plateforme vidéo (type YouTube) | senior |
| VTC (type Uber) | senior |
| Stockage clé-valeur distribué | senior |
| Votre propre système | tous |

Chaque exercice donne des chiffres d'échelle et ce que couvre une bonne réponse : [references/problems.md](references/problems.md).

<a id="security"></a>
## Sécurité

Le tableau est un outil local. Il n'écoute que sur `127.0.0.1` et ne lit et n'écrit que ses propres fichiers de séance.

- Les requêtes dont l'en-tête `Host` n'est pas local sont rejetées, ce qui bloque les attaques par DNS rebinding venant
  d'autres sites.
- Les données des séances restent dans `~/.system-design-coach/` sur votre machine. Votre schéma parvient à Claude de la
  même façon que le reste de votre conversation Claude Code.
- Aucune télémétrie. Le canevas charge ses polices (IBM Plex) depuis Google Fonts et ne fait aucune autre requête externe.
- Dans la vue cloud, Claude n'écrit du code dans votre dépôt que si vous le demandez, et ne crée ni ne modifie jamais de
  ressources cloud de lui-même.

Pour signaler une vulnérabilité, voir [SECURITY.md](SECURITY.md).

<a id="development"></a>
## Développement

```bash
git clone https://github.com/kb019/system-design-coach.git && cd system-design-coach
python3 scripts/server.py --dir /tmp/sdc-test --open                   # le tableau sur un dossier de test
python3 scripts/wait_for_submission.py --dir /tmp/sdc-test --current   # affiche le brouillon en texte
python3 scripts/validate_review.py --dir /tmp/sdc-test                 # vérifie un review.json écrit à la main
python3 scripts/server.py --dir /tmp/sdc-test --stop
```

| Chemin | Rôle |
|---|---|
| `SKILL.md` | les instructions que Claude suit pour mener une séance |
| `assets/board/` | le tableau : `index.html`, les styles dans `css/`, les scripts dans `js/` (voir son README) |
| `scripts/server.py` | serveur local et API JSON |
| `scripts/wait_for_submission.py` | attend une soumission et l'affiche en texte |
| `scripts/validate_review.py` | vérifie `review.json` |
| `scripts/sdlib.py` | fonctions partagées et liste des types de composants |
| `scripts/uninstall.py` | garde ou supprime les séances, puis retire le skill |
| `references/` | grille d'évaluation, banque d'exercices, et formats de `review.json` et `cloud.json` |

Pour tester une modification du tableau, pilotez le canevas avec Playwright (Chromium headless), écrivez un exemple de
`review.json` dans le dossier de séance, faites une capture des deux thèmes et vérifiez que la page n'affiche aucune
erreur. Si vous ajoutez un type de composant, ajoutez-le à la fois à `NODE_TYPES` dans `scripts/sdlib.py` et à `TYPES`
dans `assets/board/js/catalog.js` : les deux listes doivent être identiques.

<a id="roadmap"></a>
## Feuille de route

- **Mode dépôt.** Claude transforme votre vrai code en schéma, avec une référence `file:line` sur chaque composant. Vous
  dessinez le système de mémoire, et Claude corrige en rouge les écarts avec le code.
- **Vrais prix du cloud.** Utiliser le serveur MCP AWS Pricing ou Infracost au lieu d'estimations approximatives.

<a id="contributing"></a>
## Contribuer

Les issues et les pull requests sont les bienvenues, y compris de nouveaux exercices. Voir [CONTRIBUTING.md](CONTRIBUTING.md)
(en anglais) pour l'installation, les règles de base et la façon de tester une modification. Pour signaler un problème de
sécurité en privé, voir [SECURITY.md](SECURITY.md).

<a id="license"></a>
## Licence

MIT. Voir [LICENSE](LICENSE).
