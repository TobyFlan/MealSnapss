---
name: MealSnapss
description: Score tracker for two friends whose restaurant meal photos are judged by someone else.
colors:
  background: "#f7f3ee"
  surface: "#ffffff"
  surface-low: "#fbf8f4"
  surface-high: "#efe9e2"
  on-surface: "#1f1f1f"
  on-surface-variant: "#444746"
  outline: "#747775"
  outline-variant: "#c4c7c5"
  primary: "#0b57d0"
  on-primary: "#ffffff"
  primary-container: "#d3e3fd"
  on-primary-container: "#041e49"
  secondary-container: "#c2e7ff"
  on-secondary-container: "#001d35"
  error: "#b3261e"
  error-container: "#f9dedc"
  on-error-container: "#410e0b"
  warning-container: "#ffdf99"
  on-warning-container: "#261a00"
  success: "#146c2e"
  success-container: "#c4eed0"
  on-success-container: "#072711"
  inverse-surface: "#303030"
  viewer-black: "#000000"
typography:
  display:
    fontFamily: "Google Sans Flex Rounded, Google Sans Flex, Google Sans, Roboto, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 650
    lineHeight: 1.2
  headline:
    fontFamily: "Google Sans Flex Rounded, Google Sans Flex, Google Sans, Roboto, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 650
    lineHeight: 1.2
  headline-small:
    fontFamily: "Google Sans Flex, Google Sans, Roboto, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.2
  title-large:
    fontFamily: "Google Sans Flex, Google Sans, Roboto, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.2
  title:
    fontFamily: "Google Sans Flex, Google Sans, Roboto, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.2
  body:
    fontFamily: "Google Sans Flex, Google Sans, Roboto, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "Google Sans Flex, Google Sans, Roboto, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Google Sans Flex, Google Sans, Roboto, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.5
  label-small:
    fontFamily: "Google Sans Flex, Google Sans, Roboto, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  bar: "4px"
  chip: "8px"
  field: "12px"
  tile: "16px"
  container: "24px"
  sheet: "28px"
  full: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  gutter: "16px"
  lg: "20px"
  xl: "24px"
components:
  button-filled:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "48px"
  button-tonal:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "48px"
  button-outlined:
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "48px"
  button-danger:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "48px"
  button-small:
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "0 16px"
    height: "56px"
  chip:
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.label}"
    rounded: "{rounded.chip}"
    padding: "0 16px"
    height: "32px"
  chip-selected:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    rounded: "{rounded.chip}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.container}"
    padding: "20px"
  list-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    padding: "12px 16px"
    height: "80px"
  list-thumbnail:
    rounded: "{rounded.field}"
    size: "56px"
  status-pill-won:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary-container}"
    typography: "{typography.label-small}"
    rounded: "{rounded.chip}"
    padding: "2px 10px"
  status-pill-lost:
    backgroundColor: "{colors.error-container}"
    textColor: "{colors.on-error-container}"
    rounded: "{rounded.chip}"
  status-pill-tie:
    backgroundColor: "{colors.surface-high}"
    textColor: "{colors.on-surface-variant}"
    rounded: "{rounded.chip}"
  status-pill-live:
    backgroundColor: "{colors.success-container}"
    textColor: "{colors.on-success-container}"
    rounded: "{rounded.chip}"
  status-pill-challenge:
    backgroundColor: "{colors.warning-container}"
    textColor: "{colors.on-warning-container}"
    rounded: "{rounded.chip}"
  status-pill-bill-due:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.chip}"
  stat-tile:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.tile}"
    padding: "16px"
  fab:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary-container}"
    rounded: "{rounded.tile}"
    size: "56px"
  navigation-bar:
    backgroundColor: "{colors.surface-low}"
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.label-small}"
    height: "80px"
  navigation-indicator:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    rounded: "{rounded.full}"
    width: "64px"
    height: "32px"
  live-banner:
    backgroundColor: "{colors.inverse-surface}"
    rounded: "{rounded.tile}"
    padding: "8px 12px 8px 8px"
    height: "56px"
  bottom-sheet:
    backgroundColor: "{colors.surface-low}"
    rounded: "{rounded.sheet}"
    padding: "32px 24px 24px"
  judge-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sheet}"
    padding: "24px"
---

# Design System: MealSnapss

## Overview

**Creative North Star: "Google Material 3, light"**

MealSnapss follows Google's Material 3 conventions in a light theme only, so it looks and behaves like Gmail, Google Photos and Google Maps. The background is a warm off-white (#f7f3ee), like a tablecloth, which moves it slightly away from a stock Google settings screen. Content sits in white containers with 24px corners and no shadow. Body text is set in Google Sans Flex, self-hosted, at regular (400) and medium (500) weights. Page titles, the verdict and the win screen use a rounder, slightly wider cut of the same font at 650. There are no decorative shapes or illustrations. The meal photos are the only imagery.

Colour has fixed meanings. Google Blue is the primary colour and also stands for a win or for being ahead. Material Error Red stands for a loss or for being behind. Neutral greys stand for a tie. Containers in each colour family (light blue, light red, light grey) carry the same meanings at lower emphasis in status chips and on the verdict card.

The app is phone-first. The content column is at most 560px wide with 16px side margins. List items are 80px tall, text fields are 56px and buttons are 48px. A Material navigation bar sits at the bottom above the phone's own navigation, with a floating action button above it on the right. The judging viewer is a black full-screen view, so the photo is the only thing on screen.

**Key Characteristics:**
- Warm Background (#f7f3ee) with white containers (24px corners) and no shadows on resting content.
- Google Blue for wins and "ahead", Error Red for losses and "behind", neutral greys for ties.
- Google Sans Flex only, at weights 400 and 500.
- Material corner sizes: 24px containers, 28px sheets and dialogs, 16px tiles and FAB, 12px fields and thumbnails, 8px chips and status pills, full pills for buttons.
- Filled, tonal, outlined and text buttons, with one filled button per view.
- Motion from the `motion` library on the Material standard curve, `cubic-bezier(0.2, 0, 0, 1)`, plus springs for sliding indicators and sheets.

## Colors

The palette is Google's Material 3 baseline light theme, with the primary and error roles also used to show results.

### Primary
- **Google Blue** (#0b57d0): filled buttons, links, the focus outline, the text caret, and the selected state of the chart. It also marks a win and being ahead: the "ahead" stat value, the chart line and area above zero, the win dots in the form strip, the win share of split bars and the ahead side of diverging bars.
- **Light Blue Container** (#d3e3fd) with **Dark Navy Text** (#041e49): the "Won" status pill, the win verdict card, the "Winner" badge on a photo, the FAB, the empty-state icon circle and the picked-restaurant card, where it marks a confirmed choice rather than a win.

### Secondary
- **Light Sky Container** (#c2e7ff) with **Dark Sky Text** (#001d35): tonal buttons, the active navigation indicator, the selected segment of the segmented control, selected filter chips and the selected friend in the friend picker.

### Tertiary
- **Error Red** (#b3261e): a loss and being behind, in the same places Google Blue marks a win. Also the danger button, the swipe-to-delete action, error text, and the filled "Bill due" pill.
- **Light Red Container** (#f9dedc) with **Dark Red Text** (#410e0b): the "Lost" status pill, and the loss verdict card.
- **Amber Container** (#ffdf99) with **Dark Brown Text** (#261a00): the "Challenge" status pill for an incoming challenge.
- **Green** (#146c2e), **Light Green Container** (#c4eed0) with **Dark Green Text** (#072711): the "Live" status pill and success messages.

### Neutral
- **Warm Background** (#f7f3ee): the page background behind every screen and the map.
- **White** (#ffffff): containers, list items, stat tiles, text fields, the judge card and photo labels.
- **Pale Grey Surface** (#f8fafd): the navigation bar, the bottom sheet, the profile name field and the location card.
- **Light Grey Surface** (#e9eef6): dividers between list items, the "Tie" and "Waiting" pills, the tie verdict card, tie dots, empty bar tracks and the friend-code box.
- **Near Black** (#1f1f1f): primary text.
- **Dark Grey** (#444746): secondary text, icons, muted labels and chart axes.
- **Mid Grey** (#747775): outlines on outlined buttons, chips, fields and the segmented control, the dashed zero line in the chart, and the map marker for ties.
- **Light Grey Outline** (#c4c7c5): the top edge of the navigation bar and the scrollbar.
- **Charcoal** (#303030): the live banner and the map status message, with white text (secondary #c7c7c7).
- **Black** (#000000): the full-screen photo viewer.

### Avatar colours
Each player picks one of six colours on Friends: purple #6f43c0, teal #006a6a, amber #8a4b00, magenta #a0306b, olive #556200, slate #4f5b66. Until they pick, one is chosen from their id. It fills the circle behind their initial and rings their avatar everywhere, photo or not. None of the six is Google Blue or Error Red, so a person's colour never reads as a result, and white initials stay above 6:1 on all of them.

### Finished matches
A finished match's two photos sit 1° off-straight in opposite directions, like prints on a table, and straighten when touched; live matches stay straight so judging looks neutral. A paid bill shows as a white receipt strip with a zig-zag bottom edge inside the verdict card, the payer on the left and the amount on the right.

### Named Rules
**The Result Colour Rule.** Google Blue means a win or being ahead. Error Red means a loss or being behind. Neutral greys mean a tie. This holds in status pills, verdict cards, stat values, the form strip, bars, chart lines and map markers.

**The Chart Side Rule.** A chart line and the area under it take the colour of the side of zero they are on: Google Blue above zero and Error Red below, with the area at 12% opacity. The zero line is a dashed Mid Grey line (3px dash, 4px gap).

**The Status Colour Rule.** An incoming challenge ("Challenged") uses the Amber Container. A live match uses the Light Green Container. A bill that the player still owes uses filled Error Red with white text, which makes it the strongest status in the list.

### Meal colour

A finished match tints the page background, and the win screen takes its colour, from the winning photo's main hue (`src/color.js`). Lightness is fixed per role (tint 96%, strong 28% at 65% saturation), so white text on the win screen stays above 4.5:1 for every hue. Win blue and loss red still carry the result; the meal colour never replaces them.

## Typography

**Display Font:** Google Sans Flex Rounded, a self-hosted cut of Google Sans Flex with roundness 100, width 106 and optical size 32 fixed (47 KB)
**Body Font:** Google Sans Flex
**Chinese text:** the self-hosted files cover Latin only, so Traditional Chinese text uses the device's system font.

**Character:** One family at two weights. Headings are regular weight and larger; labels, buttons and emphasised names are medium weight at body size or smaller.

### Hierarchy
- **Display** (650 rounded, 2.25rem, 1.2): the sign-in wordmark and the winner announcement.
- **Headline** (650 rounded, 2rem, 1.2): the page title at the top of each screen. The verdict heading uses 1.5rem at the same weight.
- **Headline Small** (400, 1.5rem, 1.2): bottom sheet and judge card headings.
- **Title Large** (400, 1.375rem, 1.2): the single-line title in a detail screen's top bar (truncated with an ellipsis), empty-state headings, the invite card heading and the map header.
- **Title** (500, 1rem, 1.2): headings inside cards. The chart readout value uses 1.125rem.
- **Body** (400, 1rem, 1.5): default text and field values.
- **Body Small** (400, 0.875rem, 1.5): secondary lines, meta lines, list subtitles, error and success messages.
- **Label** (500, 0.875rem): group labels, field labels, chips and small buttons. Standard buttons use the same size.
- **Label Small** (500, 0.75rem): navigation bar labels and status pills.

### Named Rules
**The Two Weights Rule.** Text uses only regular (400) and medium (500). Hierarchy comes from size and colour.

**The Fixed Format Rule.** Money and dates always use English (en-US) formats, such as "NT$2,260" and "Nov 21", whatever language the phone is set to, so they match the surrounding English text.

**The Tabular Numbers Rule.** Money amounts, stat values, scores and number fields use tabular figures so columns of numbers line up.

**The Bilingual Judge Rule.** Every heading, instruction and button label shown to the judge is written in English followed by Traditional Chinese. The Chinese text is marked `lang="zh-Hant"`, shown on its own line at 0.9em in Dark Grey, and button labels join the two with a middle dot ("Start · 開始").

## Layout

Screens are a single column, at most 560px wide and centred, with 16px side margins and 16px between blocks. A tab screen starts with a page title (20px above it) and reserves space at the bottom for the navigation bar (80px plus the phone's safe area) and the FAB. A detail screen starts with a 64px top bar holding a back button, the title and an action. Lists are grouped under a label ("Now", then one group per month), each group in its own white container with list items separated by 1px Light Grey Surface lines. Stat tiles sit three across with 8px gaps.

When a screen has one main action, it is pinned to the bottom of the screen in a full-width filled button above a gradient that fades the Cool Grey Background in from transparent. Filter chips scroll sideways past the screen edge. Everything respects the phone's safe areas at the top and bottom.

## Elevation & Depth

Resting content is flat. Depth comes from tonal layering: white containers on the Cool Grey Background, with Pale Grey and Light Grey surfaces for nested areas. Shadows are used only on elements that float over other content.

### Shadow Vocabulary
- **Elevation 1** (`box-shadow: 0 1px 2px rgb(0 0 0 / 0.08), 0 1px 3px 1px rgb(0 0 0 / 0.04)`): labels and the replace button floating on a photo, the map header, and a filled button on hover.
- **Elevation 3** (`box-shadow: 0 4px 8px 3px rgb(0 0 0 / 0.1), 0 1px 3px rgb(0 0 0 / 0.14)`): the FAB, the live banner, the judge card and map popups.

The navigation bar uses a 1px Light Grey Outline line along its top edge. The bottom sheet sits over a black scrim at 32% opacity.

### Named Rules
**The Flat Content Rule.** Containers, list items, tiles and fields have no shadow. A shadow means the element floats above the page.

## Shapes

Corners follow the Material 3 shape scale. Containers (cards, list groups, photo slots, the verdict card) use 24px. Bottom sheets, the judge card and the map header use 28px; the sheet rounds only its top corners. Stat tiles, the FAB, the live banner, the friend-code box and the location card use 16px. Text fields and list thumbnails use 12px. Filter chips, status pills and the "Winner" badge use 8px. Buttons, the segmented control, the navigation indicator and labels floating on photos are full pills. Avatars, icon buttons, legend keys and form-strip results are circles. Thin bars in Stats use 4px.

## Components

### Buttons
- **Shape:** full pill (999px), 48px tall with 24px side padding; the small size is 40px with 16px padding.
- **Filled:** Google Blue with white text, used for the single main action of a view. On hover it gains Elevation 1.
- **Tonal:** Light Sky Container with Dark Sky Text, for secondary actions that still need weight.
- **Outlined:** Mid Grey 1px outline with Google Blue text; the default button style.
- **Text:** Google Blue medium-weight text with no container, for low-emphasis actions. A quiet variant uses Dark Grey at regular weight, and a danger variant uses Error Red.
- **Danger:** filled Error Red with white text, used only to confirm a deletion in a bottom sheet.
- **White:** white with Google Blue text, used only on the Google Blue winner screen and over the black viewer.
- **Hover:** outlined and text buttons get an 8% Google Blue background.
- **Press:** buttons scale to 0.94 to 0.97 while pressed.
- **Disabled:** every variant becomes a 12% Near Black background and border with 38% Near Black text, following Material's on-surface disabled values.

**The One Filled Button Rule.** Each view has at most one filled primary button. Other actions are tonal, outlined or text buttons.

**The Disabled Treatment Rule.** A disabled button always uses the on-surface 12% container and 38% text, whatever its variant. Opacity alone is never used to show a disabled button.

### Chips
- **Filter chip:** 32px tall, 8px corners, Mid Grey 1px outline, Dark Grey medium-weight text. A chip holding an avatar has 4px padding on the left.
- **Selected:** the outline is removed and the chip fills with Light Sky Container and Dark Sky Text.
- **Status pill:** 8px corners, 2px by 10px padding, Label Small. Won is Light Blue, Lost is Light Red, Tie and Waiting are Light Grey, Live is Light Green, Challenge is Amber, and Bill due is filled Error Red with white text.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** White on the Cool Grey Background.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** none.
- **Internal Padding:** 20px, with 12px between items.

### Inputs / Fields
- **Style:** outlined Material text field, 56px tall, white, Mid Grey 1px outline, 12px corners, 16px side padding. The label sits above the field in Label style. Placeholders are Dark Grey.
- **Focus:** the outline turns Google Blue and thickens to 2px.
- **Select:** same as a text field with a Dark Grey dropdown arrow on the right.

### Navigation
- **Navigation bar:** four destinations (Matches, Stats, Map, Friends) across the bottom, 80px tall plus the safe area, on Pale Grey Surface. On wide screens the destinations stay within the same 560px column as the content. Each destination is a 24px icon over a Label Small caption in Dark Grey.
- **Active destination:** the icon sits in a 64px by 32px Light Sky Container pill and the caption turns Near Black. The pill slides between destinations with a spring (stiffness 500, damping 38).
- **FAB:** 56px, 16px corners, Light Blue Container with Elevation 3, sitting above the navigation bar on the right. On Matches it is extended with the label "Challenge".
- **Live banner:** on the other tabs, a Charcoal bar with 16px corners appears to the left of the FAB to show the most urgent match, with a "+N" badge for other matches waiting on you (your own challenges waiting on a friend aren't counted), entering from 24px below with a spring (stiffness 420, damping 34).
- **Top bar:** on detail screens, 64px tall with 48px circular icon buttons in Dark Grey and an 8% Dark Grey hover background.

### List items
Two-line Material list items, 80px tall: a 56px food thumbnail (12px corners), or a Light Grey Surface placeholder with a photo icon when a match has no photos yet, the restaurant name in medium weight, "vs Name · Date" in Body Small, and on the right a status pill over the TWD amount. Swiping a list item left reveals an 88px Error Red delete action; the item snaps open or closed with a spring (stiffness 500, damping 40).

### Stats
A segmented control (full pill, Mid Grey outline, 40px) switches between wins and money; the selected segment fills with Light Sky Container and the fill slides with the same spring as the navigation indicator. Below it, three stat tiles (an even money balance reads "Even" in neutral, not "Ahead"), the chart, a form strip of 28px result circles and per-friend bars. The chart line draws in over 0.7s on the standard curve.

### Verdict card
On a finished match, a 24px-cornered card filled with the result container colour: Light Blue for a win, Light Red for a loss, Light Grey for a tie. The heading is 1.5rem regular weight. Below it, one line says who pays the bill, and once the bill is entered it says who paid and how much ("Ana paid NT$2,260."). Then comes the head-to-head record, written the same way everywhere: "Your record with Sam: 2 won · 2 lost · 1 tie" (Friends shows the same "2 won · 2 lost · 1 tie"). The losing photo stays in colour, slightly dimmed (saturate 0.55, brightness 0.8), and the "Winner" badge carries the result. Either player can enter the bill; the loser is prompted first. Undoing a verdict needs a confirmation, clears the bill, and leaves a note on the match saying who undid it.

### Photo viewer and judge card
A black full-screen view. Photos slide sideways with a spring (stiffness 380, damping 38), with a "1 / 2" counter below. When judging, the judge must view both photos before a pick counts: until then the only action is "Next photo · 下一張"; afterwards "Pick this one · 選這張" sits alone at the bottom, and 48px previous and next buttons sit at the left and right edges of the photo, at mid-height, far from it. A pick saves first ("Saving… · 儲存中", with the close button hidden) and the win screen plays only once it is saved. A save that fails or takes longer than 10 seconds shows a bilingual card offering "Try again · 再試一次" without losing the chosen photo; if the match was deleted meanwhile, the card says so instead. Outside judging, the viewer names whose meal is on screen. Opened from a match outside judging, the viewer only shows photos. The judge card is white with 28px corners and Elevation 3, docked at the bottom of the viewer, and its text follows the Bilingual Judge Rule. When a winner is picked, a Google Blue circle expands from the centre over 0.7s on the standard curve, the winner's avatar springs in at 128px with a white ring, and confetti in the four Google brand colours (#4285f4, #ea4335, #fbbc04, #34a853) fires at 0.42s. Confetti is skipped when the device asks for reduced motion.

### Bottom sheet
Pale Grey Surface with 28px top corners over a 32% black scrim, rising with a spring (stiffness 360, damping 32). The heading uses Headline Small. Actions sit at the bottom right; the first action loses its outline and becomes a text button. The confirming action is Error Red only for deleting; other confirmations (calling a tie, accepting on this phone) use Google Blue. Errors show inside the sheet, and Tab stays inside it while it is open.

### Challenge cards
An incoming challenge shows the challenger's avatar, "Sam challenged you" and the three rules of the game, with Decline and Accept pinned to the bottom. An outgoing challenge shows a progress spinner, "Waiting for Sam", and two full-width buttons: "Accept on this phone" (tonal) for a friend at the same table, then "Cancel challenge" (outlined).

## Do's and Don'ts

### Do:
- **Do** use Google Blue (#0b57d0) for wins and being ahead, Error Red (#b3261e) for losses and being behind, and neutral greys for ties, everywhere results are shown.
- **Do** colour each part of a chart line and its area by the side of zero it is on.
- **Do** use the Amber Container for an incoming challenge and filled Error Red for "Bill due".
- **Do** put content in white containers with 24px corners on the Warm Background (#f7f3ee), without shadows.
- **Do** use the Material corner sizes: 24px containers, 28px sheets and dialogs, 16px tiles and FAB, 12px fields and thumbnails, 8px chips and status pills, full pills for buttons.
- **Do** keep one filled primary button per view and make other actions tonal, outlined or text.
- **Do** use the on-surface 12% background and 38% text for every disabled button.
- **Do** set all text in Google Sans Flex at 400 or 500, with tabular figures for numbers.
- **Do** write judge-facing text in English followed by Traditional Chinese marked `lang="zh-Hant"`.
- **Do** use the standard curve `cubic-bezier(0.2, 0, 0, 1)` and the springs listed above for new motion, and respect reduced motion.

### Don't:
- **Don't** use Google Blue or Error Red to mean the opposite result, or use them for decoration.
- **Don't** use weights other than 400 and 500.
- **Don't** add a dark theme; the app is light only.
- **Don't** add decorative shapes or illustrations; the meal photos are the only imagery.
- **Don't** put shadows on resting containers, list items, tiles or fields.
- **Don't** show a disabled button by lowering its opacity.
