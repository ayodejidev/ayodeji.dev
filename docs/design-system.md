# Developer Field Notes

Version 2 · Quiet editorial · ayodeji.dev · 11 December 2026

A personal publication for a developer advocate who builds, writes, and speaks.
The visual identity combines a warm reading surface, clear typography, original
photography, and generous spacing. The person introduces the work; the work carries
the page. Rules separate sections, while space groups related content.

## Files and adoption

- `src/styles/design-tokens.css`: reusable semantic tokens for both themes.
- `docs/design-system.html`: standalone visual specimen; open in a browser.
- This document: component, page, interaction, and editorial specifications.

All pages use this system through `BaseLayout`, which sets
`data-design="field-notes"` on the root element. `design-tokens.css` defines the
shared palette and scales; `global.css` provides component foundations;
`field-notes.css` provides shared page treatments; `home.css` holds homepage
compositions. Keep all public queries behind `getPublicEntries()` and its helpers.

Quiet editorial is the shared design across the site. `BaseLayout` sets
`data-design-variant="quiet-editorial"` on every page, and the v2 type and shape
tokens are the global defaults. Archives, articles, guides, talks, Connect, search,
and the footer use the same sans-serif labels, control shapes, and spacing.
The palette, theme preference, public content, and URLs are unchanged. Reuse shared
components and tokens when adding routes; the specimen previews these foundations.

## Design principles

1. Lead with useful work. Give article titles and talk subjects the strongest hierarchy.
2. Keep a human presence. Use the real portrait, natural language, and original photography.
3. Make structure easy to follow. Align content and use rules at meaningful boundaries.
4. Use developer cues with purpose. Monospace supports code and keyboard shortcuts;
   dates, topics, and navigation use readable sans-serif text.
5. Make the default experience complete. Navigation and content work without JavaScript;
   search, theme persistence, and copy controls enhance it.

References: [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/typography)
for legibility and hierarchy; [IBM Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/overview)
for alignment and spacing; [GitHub Primer](https://primer.style/product/primitives/color/)
for semantic colour roles. The earlier [Claude.dev](https://claude.dev/) and
[Stripe.dev](https://stripe.dev/) references still inform the writing and mixed-content
structure. The palette and component rules below are specific to this site.

## Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#F7F5F0` | `#000000` | Page canvas |
| `--surface` | `#FFFEFA` | `#111111` | Search dialog, raised controls |
| `--surface-soft` | `#EEECE6` | `#1C1C1C` | Hover backgrounds, inline code, callouts |
| `--text` | `#202124` | `#F1EFE9` | Titles and body copy |
| `--muted` | `#62635F` | `#B0B1AA` | Dates, descriptions, captions |
| `--line` | `#D6D4CC` | `#42443F` | Decorative rules and group separators |
| `--control-border` | `#85867F` | `#85877F` | Input boundaries and control outlines |
| `--brand` | `#1F5E8E` | `#8FC4EB` | Links, focus indicators, primary actions |
| `--brand-strong` | `#16466B` | `#B5DCF7` | Link and primary action hover |
| `--on-brand` | `#FFFFFF` | `#000000` | Text on primary actions |
| `--success` | `#326446` | `#9BC6A7` | Positive status, with a text label |
| `--danger` | `#A33232` | `#F0AAAA` | Errors, with a text explanation |

True black is the dominant dark-mode canvas. Reserve charcoal for raised surfaces
and quiet emphasis so the background stays black throughout the site.
Use text, muted, and brand on the three neutral surfaces. Use on-brand on brand
and brand-strong fills. The subtle line colour is decorative; use control-border
where a boundary identifies a control. Keep code blocks charcoal in both themes.
Do not place captions directly over photography or reduce text contrast with opacity.

## Typography

Use the system sans-serif stack for reading, navigation, and supporting text.
Reserve the system monospace stack for code and keyboard shortcuts. No external
font request is required. Use 400 for text, 500 for content titles and actions,
and 600 for page and section headings.

| Role | Token | Size | Leading / weight |
| --- | --- | --- | --- |
| Hero title | `--type-display` | 40–56px fluid | 1.12 / 600 |
| Introduction | `--type-intro` | 18–20px fluid | 1.65 / 400 |
| Section heading | `--type-section` | 24–32px fluid | 1.2 / 600 |
| Featured title | `--type-card` | 22–28px fluid | 1.3 / 500 |
| Index row title | `--type-entry` | 20–24px fluid | 1.3 / 500 |
| Article body | `--type-prose` | 18px | 1.75 / 400 |
| Interface body | `--type-body` | 16px | 1.65 / 400 |
| Secondary interface text | `--type-small` | 14px | 1.5 / 400 |
| Metadata and section labels | `--type-label` | 14px | 1.5–1.6 / 400, sans-serif |

Heading tracking: -0.025em to -0.04em; body and metadata: normal.
Use sentence case for titles and supporting labels. Avoid uppercase category
strips and monospace paragraphs. Metadata must remain readable at browser zoom
and may wrap. Use these shared roles across page types rather than adding
independent font scales for each template.

## Layout and spacing

Use a 4px base with 4, 8, 12, 16, 24, 32, 48, 64, and 96px spacing tokens.
Page width is 1120px; reading width is 680px. Page gutters range from 20 to 40px.
Main sections use 64px vertical space on desktop and 40px on small screens.
Content rows use 32px vertical padding; adjacent metadata items use 8–12px gaps.
Use 48px between featured columns on desktop, 32px at intermediate widths.
Keep 16px between shared card rows and 24px from a cover to its metadata.

Use `--radius-control: 6px` for controls and `--radius-media: 8px` for portrait
and cover images. `--radius` aliases the control radius within the variant.
Keep content groups open on the canvas; reserve bounded surfaces and shadows
for controls and overlays. Do not add a rounded panel around every article.

| Viewport | Layout |
| --- | --- |
| Below 680px | One column; stacked metadata; full-width actions when needed |
| 680–899px | Two columns for Featured; compact navigation |
| 900px and wider | Full navigation; introduction with portrait; aligned index rows; article sidebar |

Use `minmax(0, 1fr)` for flexible grid tracks and allow long titles to wrap.
At 320px wide, the page must not scroll horizontally. Code and data tables may
scroll inside their own containers. At 200% zoom, navigation and text must reflow.
Retain useful media on mobile; reduce its size or stack it above the title.

## Components

### Header and navigation

Use a 72px minimum header height with a bottom rule. The identity is `ayodeji.dev`.
Keep Writing, Speaking, Uses, and Connect as the primary navigation; the identity
links home. Use clear 22px search and theme icons, with a visible Search label
when space allows. Projects may
remain a homepage section until a dedicated route exists. Mark the current page
with `aria-current="page"`, darker text, and an underline. Below 900px use the
existing native disclosure menu. Search and theme controls have 44px targets and
accessible names. Display the search shortcut as a hint, never as the only trigger.
In Quiet editorial, identity and navigation use sans-serif text. Desktop navigation
links also have a 44px minimum height. Keep the existing native search and theme controls.

### Personal introduction

Use a two-column composition with text and a 160–220px portrait on desktop.
Use a short sentence-case role above the name, followed by at most two short
sentences. Show “Read my writing” as an underlined blue text action and “Connect
with me” as a quieter text action; both retain 44px targets. Keep social links
below the introduction. On mobile, show a 120px portrait above the copy.
Give the image useful alt text; retain the source image's natural colour and
soften its corners with the media radius.

### Featured content

The homepage's “Featured” section uses ordered canonical paths in `selectedWork` on
`src/content/pages/home.md`. Resolve those paths through public-content helpers;
fail the build for missing or unpublished selections. Use two open columns on
desktop and one on mobile. Keep original covers at 16:9 with softly rounded corners
and no enclosing card border. Do not repeat selected talks in the homepage talk list.
Across each desktop pair, share rows for covers, metadata, titles, descriptions,
topics, and action links. Let the tallest content set each row's height so titles,
descriptions, and actions align without truncation or fixed text heights. On mobile,
each card returns to its natural stacked layout.

The Featured archive shows public entries explicitly marked `featured: true` across writing, talks,
projects, appearances, and routed pages. Use a 16:9 cover beside the title, description,
and publication metadata. Stack the cover above the copy below 680px. Keep text
outside the image. If the entry has no cover, give the title the space instead.
Order the archive by date descending, then stable type/ID. Omit an empty selection;
do not automatically feature the latest article. The archive is independent of
the homepage selection, so older work remains available.

### Content index row

Use a semantic list with rules between items. Desktop columns:
112px date, flexible title and description, 100px type or duration. Put topics below
the description. On mobile, stack date, content, and type in reading order. The title is the
main link; topic links are separate siblings, with no nested interactive elements.
Hover underlines the title; keyboard focus remains clear. Avoid full-row fills
in content archives, where spacing already separates the entries.

### Talk row

Show date, talk title, conference, location, and text status (`Upcoming` or
`Past talk`). Provide separately named slides, recording, and event links only
when their URLs exist. Use `<time datetime>` for dates. Do not rely on a status
dot or colour alone. Preserve current event timing behaviour and public filtering.

### Project and featured work

Use two restrained columns on larger screens, one on mobile. Each item includes
a name, a specific description of the work, topics, and explicit outbound links.
Use original cover media where available. Spacing and shared alignment provide grouping;
shadows are reserved for overlays. Add outcomes only when supported by source content.

### Buttons and links

Primary button: brand fill, on-brand text, 1px border, 6px radius, minimum 44px height.
Secondary: transparent fill, text colour, control-border outline. Hover uses
brand-strong for primary and surface-soft for secondary. Use anchors for navigation
and buttons for actions. Inline prose links are underlined at rest. Icon controls
need accessible names. Disabled actions have an explicit explanation where needed.
Use a text action for editorial navigation when a button fill would compete with
the content. Primary text actions are underlined at rest; secondary actions have
an underline on hover and retain the same visible keyboard focus.
Do not append decorative arrow glyphs to links, titles, or action labels.
Use descriptive wording, underlines, and visible focus to identify links.
External web links open in a new tab with `rel="noopener noreferrer"`. Use the
shared `Link.astro` component for template destinations that can be external;
Markdown links receive the same attributes at build time. Internal navigation
and contents links stay in the same tab.

### Topics and filters

Render topic links as quiet sans-serif text with generous interactive padding.
Use a visible underline or filled neutral surface for the selected filter, with
`aria-pressed` on toggle buttons. Keep topic slugs lowercase ASCII while rendering
human-readable labels. Filtering must provide an empty state and a clear reset.

### Search dialog

Retain the native `<dialog>` and existing dependency-free index search. Width:
620px maximum with 16px viewport clearance. Writing search remains scoped to its
collection; its empty state opens global search with the current query and returns
focus to that trigger on close. Include a labelled input, close action,
live result count, content type, title, and description. Specify loading, results,
empty, and unavailable states. Keep the unavailable message visible if loading fails.
Escape closes the dialog; restore focus to the invoking control. Arrow navigation
and the shortcut supplement Tab navigation. Fetch only the public content index.

### Article body

Use the 680px reading column with 18px text and 1.75 leading. Place the table of
contents beside it above 900px, otherwise in a disclosure before the body. Keep
contents before Markdown export controls in DOM and mobile reading order.
Underline links; use muted captions beneath figures; preserve code whitespace.
Code blocks have a charcoal background, horizontal overflow, and a labelled copy
button with success/failure feedback. Tables use header cells and local overflow.
Related content follows the article with two or three ruled items.

### Newsletter and footer

Use the shared footer on every page. Start with a newsletter section describing
what readers can expect and link to the existing Substack destination. Follow
with the site identity and grouped Explore and Connect links, then copyright
and a back-to-top link. Use ruled divisions, the neutral soft surface, and native
links, sentence-case labels, and sans-serif metadata. Stack the newsletter and link groups on small screens. Keep the homepage
free of a duplicate newsletter block. No embedded subscription form is needed.

## Page compositions

- **Home:** two-sentence introduction → Featured → latest writing → upcoming/recent
  talks → footer (including newsletter). Omit empty groups.
- **Blog:** title and short introduction → topic navigation → article index → footer.
- **Speaking:** short description → Invite me to speak → upcoming talks in ascending date order → past talks
  in descending date order → footer.
- **Connect:** introduction → dedicated speaking inquiries with async contact →
  separate coffee chat booking, alongside social channels → footer.
- **Featured:** introduction → interviews, community work, and appearances → footer.
- **Uses:** title and introduction → category jump links with item counts →
  Markdown categories with open two-column gear lists → footer. Reuse the Writing
  category controls, with 44px targets and one horizontally scrollable row on mobile.
  Keep the active category in view as the reader moves between sections. Keep this navigation
  sticky below the site header, with an opaque theme background and section-jump
  offsets that account for its height. Highlight the section being read
  with the shared active category treatment and `aria-current="location"`,
  updating on scroll without changing the URL or keyboard focus. Generate labels,
  anchors, and counts from Markdown. Stack the lists on mobile. Use shared entry-title and body-text
  roles, with a quiet rule before each category and no enclosing card surfaces.
- **Article/talk:** title and metadata → optional cover → body and contents → source
  links and related work → footer.

## Interaction and accessibility acceptance

Write page copy in the first person, using everyday words and concrete examples.
Keep introductions brief and avoid repeating them beneath page descriptions.
Use direct actions such as “Read my writing”, “Watch a talk”, and “Message me on
LinkedIn”. Keep official article and talk titles, technical terms, and useful
functional labels such as “Copy as Markdown”. The visual field-notes aesthetic
does not require formal portfolio language or slogans in every section.

- Use native landmarks, one h1 per page, sequential headings, and the skip link.
- Text should meet 4.5:1 contrast; meaningful control boundaries and focus indicators
  should meet 3:1 against adjacent surfaces. Verify rendered pairings when adopting.
- Use a 2px brand focus outline with 4px offset; never remove an outline without
  an equally visible replacement. Sticky headers must not obscure anchor targets.
- Use 44px targets for standalone controls and adequate separation for inline links.
- Theme follows the system preference until explicitly selected; persist the choice
  when storage is available. A storage failure must not break page interaction.
- Limit transitions to colour, background, and border, for 140ms. Respect reduced
  motion and avoid autoplay, parallax, and decorative layout movement.
- Verify keyboard navigation, both themes, 320px width, 200% zoom, long titles,
  missing covers, empty collections, and failed search before rollout.

## Repository guardrails

Keep Astro, plain CSS, repository Markdown, colocated media, and folder-derived
IDs. Preserve feeds, canonical URLs, aliases, topic routes, raw Markdown, and
`content-index.json` schema version 2. The specimen uses authored example text;
it is outside `src/pages` and does not add a public route or query content.
No new client framework, font service, image service, CMS, or search dependency
is needed. Run all repository checks before handing off an implementation.
