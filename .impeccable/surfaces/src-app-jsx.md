---
version: 1
slug: "src-app-jsx"
primary_target: "src/App.jsx"
related_targets: []
---

## Scope

The whole MealSnapss app (Operate mode): sign in, Matches, Stats, Map, Friends, New challenge, Match, and the full-screen judging viewer. Phone-first, light only.

## Direction contract

THESIS: A Google-app scorekeeper. It uses Material 3 conventions people already know from Gmail, Photos and Maps, so the only thing a player has to think about is the match.

OWN-WORLD: Light Material 3 surfaces: a cool off-white background (#f0f4f9) with white rounded containers (24px), tonal buttons and chips, and no decorative shapes. Google blue (#0b57d0) is the primary colour and stands for wins and "ahead"; Material error red (#b3261e) stands for losses and "behind". Neutral greys are used for ties. Google Sans Flex for all text, in regular and medium weights.

STORY: The player challenges a friend from the floating action button and picks the restaurant from a Google search. The friend accepts, both add a photo, and the judge swipes through a black full-screen viewer and swipes up on the winner. The loser enters the bill. Matches, Stats (wins and money, by friend) and Map show the history.

FIRST VIEWPORT (Matches, 390×844): a large regular-weight "Matches" title. A "Now" list of live matches and challenges, then month groups of two-line list items (avatar, name, restaurant and date, a status chip and the TWD bill) in white rounded containers. A Material navigation bar docked at the bottom above the phone's own navigation, with a floating action button above it on the right.

FORM: seed: none (pinned). Pinned by the owner: "bin the funky shapes and just go with a google style. sleek and clean", replacing the Bauhaus world. The screen structure, bottom navigation, stacked photos, swipe-up pick and the expanding winner animation with confetti stay from the owner's earlier spec.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
