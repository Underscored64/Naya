# Naya — Système de design (v5 — LIQUID CLARITY)

Référence unique pour tout le visuel. Consolidation des règles 08b / 08c / 08d et
de la direction artistique « Liquid Clarity ». Remplace v4 (dont la palette beige
et la police hébergée `TeX Gyre Heros`, désormais retirées).

Direction : identité **Liquid Glass** affirmée sur la navigation et les éléments
flottants, sobriété **fintech** sur les données, composition élégante et lisible,
hiérarchie typographique maîtrisée, interactions fluides. Naya est un **assistant
financier intelligent**, pas un dashboard : le flux de **messages intelligents
contextualisés** domine l'expérience ; la synthèse financière et les graphiques
restent secondaires.

---

## 1. Palette

| Rôle | Jeton | Clair | Sombre | Usage |
|---|---|---|---|---|
| Fond | `--bg` | `#ffffff` | `#15171a` | **Fond général de page, toujours blanc pur.** Aucun dégradé, aucun fond gris sous les formulaires (08c). |
| Fond discret | `--bg-2` | `#f5f5f6` | `#1a1d20` | **Usage restreint** : zones de séparation, de repos, champs au repos, liserés de repos. Jamais fond de page. |
| Surface | `--surface` | `#ffffff` | `#1f2226` | Cartes et listes **opaques** (données, formulaires). |
| Encre | `--ink` | `#1c1c1e` | `#f2f1ef` | Texte principal, chiffres. |
| Encre douce | `--ink-soft` | `#6b6b70` | `#a9acb1` | Texte secondaire, sous-titres. |
| Gris (secondaire) | `--grey` | `#8e8e93` | `#7d8086` | Icônes inactives, texte tertiaire. |
| Gris clair | `--grey-light` | `#e5e5e7` | `#2a2d31` | Bordures, séparateurs, fond des pastilles inactives. |
| **Vert (accent unique)** | `--accent` | `#3c6e71` | `#4d8a8d` | **Boutons principaux + icône de navigation active.** Seule couleur vive de l'appli, à parcimonie (08b). |
| Alerte | `--warn` | `#b4532a` | `#e08a5f` | « ça ne va pas », manque d'argent, erreurs. |

**Verre (deux niveaux modérés, voir §2)**

| Rôle | Jeton | Clair | Sombre |
|---|---|---|---|
| Verre navigation | `--glass-nav-bg` / `--glass-nav-blur` | `rgba(255,255,255,.88)` / `16px` | `rgba(31,34,38,.88)` / `16px` |
| Verre flottant | `--glass-card-bg` / `--glass-card-blur` | `rgba(255,255,255,.92)` / `10px` | `rgba(31,34,38,.92)` / `10px` |

**Exceptions vert (documentées, non extensibles sans accord)**
1. Boutons principaux (`.btn-primary`).
2. Icône de l'onglet actif (`.icon-pill--active`).
3. Lien **« + Nouveau client »** (`.app-entry__newclient`) — un seul appel à action
   secondaire en vert, documenté par la règle 08c.

Règle : une seule couleur vive (`--accent`), à parcimonie. Jamais de seconde
couleur vive, jamais de dégradé multicolore. Le vert n'apparaît **jamais** sur les
chiffres ou les graphiques.

## 2. Liquid Glass — deux niveaux, modéré (direction A+B)

- **Niveau 1 — Navigation (`.glass-nav`)** : verre **affirmé**. `--glass-nav-bg`
  `.88` / blur `16px`. **Collé au bord de l'écran** (sidebar desktop, barre mobile,
  navbar landing) : `border-radius: 0`, pas d'ombre flottante, seul un liseré de
  1px `--grey-light` la sépare du contenu. C'est ici que le verre se lit le plus.
- **Niveau 2 — Éléments flottants (`.glass-card`)** : verre **modéré**. `.92` /
  blur `10px`, liseré 1px + ombre douce. Usages : notifications d'accueil,
  **carte de résumé mensuel**, modales, hero de la landing. Le verre n'est visible
  que **au-dessus d'un fond non uni** ; sur blanc pur il reste discret.
- **Pas de verre sur les données fixes** : formulaires (`.surface-card`, opacités
  pleines) et listes (`.list-card`) restent **opaques**. Sobriété fintech sur
  tout ce qui doit se lire sans distraction.
- Deux familles de surface seulement — **opaque** (`.surface-card`, `.list-card`,
  champs, boutons) et **verre** (`.glass-nav`, `.glass-card`, `.back-pill`).
  On ne multiplie pas de variantes ; toute nouvelle surface doit s'y rattacher.
- `prefers-reduced-motion` : le verre ne bouge pas ; les animations se coupent (§5).

## 3. Typographie

- **Pile système native** — pas de police hébergée, pas d'`@font-face`, pas de
  Google Fonts. Sur appareil Apple on obtient la stack SF ; ailleurs les
  fallbacks sont élégants et cohérents.
  - `--font-display` : `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    Helvetica, Arial, sans-serif` — titres, chiffres, hero (`font-weight: 700`).
  - `--font-body` : `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    Helvetica, Arial, sans-serif`.
- Hiérarchie : chiffres-clés 1.6–2.4rem (gras, `tabular-nums`) → titres de bloc
  ~1.15rem → labels `0.82rem` (600, `--ink-soft`). Montants toujours en **gras**,
  jamais en fin.
- La distinction display/corps repose sur le **poids et la taille**, non sur une
  famille différente.

## 4. Icônes

`lucide-react`, `strokeWidth={1.75}`, posées dans `.icon-pill` (gris au repos :
fond `--grey-light`, icône `--grey` ; actif : fond `--accent`, icône blanche).
Toute icône d'action ou d'état passe par une pastille cohérente.

## 5. Mouvement — avec `motion`

Fonctionnel, **jamais décoratif ni omniprésent**. Toute passe `motion` est une
tâche séparée de la structure/logique de l'écran (voir `PLAN.md`, tâche 09).

- Changement d'écran : `AnimatePresence` + fondu / `translateY` léger, ~220 ms.
- Pastille d'onglet actif : `layoutId` partagé entre onglets (glissement fluide).
- Apparition en cascade des messages d'accueil : `staggerChildren` modéré
  (~40 ms).
- Hero flottant (landing) : oscillation continue légère, coupée sous
  `prefers-reduced-motion`.
- **Réglage global** : `useReducedMotion()` de `motion` partout ; `base.css`
  neutralise transitions/animations comme filet de sécurité.

## 6. Accueil — messages intelligents d'abord

Ordre :
1. **Messages intelligents contextualisés** (1–3 `.glass-card`) : phrases
   concrètes en langage naturel (« Il vous manque 7 000 F ce lundi »,
   « Esi vous doit 12 000 F »). C'est le cœur de Naya.
2. **Synthèse financière** (carte de résumé du mois : solde, mini-courbe) —
   secondaire, en `.glass-card`.
3. **Listes** groupées (`.list-card`) — au besoin, toujours après les messages.

Jamais de camembert, jamais un tableau de bord à interpréter en premier. La
synthèse et les graphiques ne dépassent jamais les messages.

## 7. Responsive — mobile et desktop à parts égales

Deux expériences **conçues à l'identique en importance** :
- **Mobile** : barre `.glass-nav` en bas, colonne unique, messages empilés.
- **Desktop (≥ 768px)** : sidebar `.glass-nav` latérale collée à gauche, contenu
  centré (`max-width` confortable, ex. 960–1100px), grilles qui s'ouvrent sans
  casser la hiérarchie.
- Pas d'approche « mobile-first qui pénalise le desktop » : le desktop gagne en
  largeur et en parallélisme, le mobile en simplicité ; les deux partagent les
  mêmes surfaces, espacements et niveaux de verre.

## 8. Espacements

Système cohérent sur une échelle de `--space-1`→`--space-8` (4 / 8 / 12 / 16 /
24 / 32 / 48 / 64 px). Composition **aérée** : espacements verticaux généreux
entre les blocs (messages / synthèse / listes) plutôt qu'un empilement serré.
Pas d'augmentation arbitraire : on choisit un cran de l'échelle et on le réutilise.

## 9. Vérification visuelle (humain)

Après chaque tâche de design :
- Le verre se voit-il sur la navigation et les flottants, et reste-t-il discret
  sur les données ?
- Un seul accent vert, à parcimonie (3 exceptions §1) ?
- Icônes toutes en pastilles cohérentes ?
- Accueil = messages avant chiffres ?
- Rayons : 16px partout, 999px **uniquement** sur `.back-pill` ?
- Fonds de page blancs purs, formulaires opaques, listes groupées ?
