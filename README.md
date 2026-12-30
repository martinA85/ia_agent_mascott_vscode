# IA Agent Mascott

Un petit compagnon en pixel art qui vit dans VS Code au rythme de ton agent de code IA : il lit, écrit, réfléchit, s'affole quand ça plante et t'appelle quand l'agent attend ton accord.

*A tiny pixel-art companion that reacts live to your AI coding agent. The interface is in French for now.*

![L'aquarium](docs/aquarium.gif)

![Le T-Rex et le magicien](docs/themes.gif)

> Projet perso, gratuit, entièrement vibe codé.

## Démarrer

1. Installer l'extension, puis ouvrir la vue **IA Agent Mascott** dans l'explorateur.
2. Cliquer sur **Brancher mon agent** et cocher ceux à suivre.
3. Pour tout voir sans attendre : **IA Agent Mascott: Voir la démo des réactions**.

Il faut Node.js dans le `PATH`.

La vue se déplace par glisser-déposer, par exemple vers le panneau du bas.

## Agents compatibles

| Agent | Activité en direct | Demande d'accord | Tests en fond |
|---|---|---|---|
| Claude Code | oui | oui | oui |
| Codex | oui, après avoir approuvé IA Agent Mascott avec `/hooks` | oui | non |
| GitHub Copilot | oui | oui | non |
| Gemini CLI | oui | oui | non |
| Cursor | après chaque action | non | non |

IA Agent Mascott observe seulement : il n'autorise et ne bloque jamais rien. Projet indépendant, sans lien avec les éditeurs de ces outils ; les noms cités sont leurs marques respectives.

Un autre agent sait lancer des hooks avec du JSON sur l'entrée standard ? Fais-lui exécuter `node ~/.bidule/hook.js monagent`.

## Les thèmes

Bouton **Décor**, pot de peinture en haut de la vue, ou **IA Agent Mascott: Changer de thème** : aquarium, T-Rex ou magicien. Le nom et le niveau sont partagés.

## Ses règles de vie

- Un commit réussi : 2 paillettes. Des tests qui passent : 1 paillette. Il en faut une pour le nourrir.
- Pendant les tests, même lancés en fond, trois fioles bouillonnent dans le bac. Elles virent au vert ou au rouge selon le résultat.
- Chaque outil utilisé par l'agent donne un peu d'XP. Il change d’allure aux niveaux 5 et 12, et le bac se remplit de plantes.
- Aucune corvée : il n'a jamais faim et ne boude pas.
- Quand il est libre, il se balade, fouille le sable, fait des loopings et suit ta souris.
- Un clic sur lui le caresse, et calme une demande d'accord déjà traitée.

## Mettre ses propres sprites

Réglage `bidule.spritesFolder` : un dossier avec `idle.gif`, et si tu veux `work`, `ask`, `error`, `done`, `sleep` (gif, png ou webp).
Pour retoucher les dessins : `media/sprites.js` (aquarium) et `media/land.js` (T-Rex, magicien), une lettre par pixel.

## Vie privée et fonctionnement

IA Agent Mascott ajoute des hooks dans la configuration des agents cochés (l'original est copié à côté). Ils lancent `~/.bidule/hook.js`, qui dépose un résumé : nom de l'outil, fichier, début de la commande. L'extension le lit puis l'efface. Les prompts, le contenu des fichiers et les réponses ne sont pas gardés, rien ne sort de ta machine et aucun token n'est consommé.
Pour les tests en fond, l'extension surveille aussi la fin du fichier de conversation de l'agent.
Chaque fenêtre VS Code ne suit que les sessions lancées dans son dossier.

**Avant de désinstaller**, lance **IA Agent Mascott: Ne plus suivre aucun agent**.

Si le compagnon ne bouge pas, vérifie que les effets d'animation sont activés dans ton système : il respecte ce réglage.

Si ton agent tourne dans WSL, ouvre aussi le dossier dans VS Code via WSL.

## Contribuer

`F5` pour tester, `npm test`, puis `npm run package`. Un thème, c'est un décor dans `media/` et quelques mots dans `lib/themes.js`. Un agent, c'est une entrée dans `lib/hooks.js` et ses noms d'outils dans `hook/hook.js`. Merci de ne proposer que des créatures originales.
