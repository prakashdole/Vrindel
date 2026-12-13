# DESIGN.md · VRINDEL · v3

Contract for the VRINDEL redesign on branch `vrindel-redesign`. It replaces the alpha DESIGN.md on `fork-1-vrindel`. Pages are rebuilt one at a time, homepage first. Pages not yet rebuilt keep the legacy styles marked in `app/style.css`.

## 0. What is true today
- VRINDEL is one chat where each reply can come from a different AI model, and the whole conversation carries over.
- The site is a marketing page. Replies are prepared examples. There are no accounts, live models, checkout or free tier.
- No number, model name, speed, context size, retention promise or quote appears unless the owner confirmed it (§9). A missing fact is left out. It is never invented or written as "pending".

## 1. Direction
- Product: switch AI models mid-conversation without re-explaining anything.
- Character: exact, mechanical, quietly theatrical.
- World: machined steel and cable on black. Blue and red appear in the artwork only as work lights, never as UI glow.
- Rich places: the hero ribbon, the workspace and the Rain Room finale. Two supporting steel shots (the guides strip and the guard) sit in their own sections and add no colour except the guard's red line.
- Signature: a 1px thread line joins the replies in the workspace. When the model changes, one point of light travels along it.
- Identity test: with every image removed, the page must still read as VRINDEL (thread line, workspace, type, wordmark).

## 2. Colour (all in `app/tokens.css`; no hex values in component CSS)
| Token | Value | Use |
|---|---|---|
| `--canvas` | `#08090A` | page background |
| `--surface-1` | `#0F1012` | app window, table, footer |
| `--surface-2` | `#16171A` | hover, selected row, Pro column |
| `--surface-3` | `#1E2024` | inputs, composer, code blocks, keycaps |
| `--line` | `rgb(255 255 255 / .08)` | dividers and borders |
| `--line-strong` | `rgb(255 255 255 / .14)` | input and secondary button borders |
| `--edge` | `inset 0 1px 0 rgb(255 255 255 / .06)` | top highlight on raised surfaces |
| `--ink` | `#F4F4F5` | main text |
| `--ink-2` | `#A1A1AA` | secondary text |
| `--ink-3` | `#8A8A94` | meta text (at least 4.77:1 on every dark surface) |
| `--accent` | `#287BFF` | selected-model marker, focus ring, thread light, Pro column top line |
| `--red` | `#FF7268` | the Uncensored rule only |

- The accent is always a line, a ring or a point. Never a filled button, a large surface, or text on a blue fill (white on `#287BFF` is 3.56:1).
- No gradients on text or surfaces, no glows, no coloured shadows, no colour blobs, no glass except the nav blur.
- Artwork drawn on black uses an edge `mask-image` fade so no seam shows against `--canvas`.
- The whole homepage is dark. A light section is deferred.

## 3. Type
- Instrument Sans (`app/fonts/instrument.woff2`) for headlines and body.
- Mono: the system stack in `--mono` for model labels, meta and code. No web font.
- Michroma only for the VRINDEL wordmark. No other families. The ticket's serif italic title is the one exception, because it is a story prop.
- Sizes: 12 / 13 / 14 / 16 / 18 / 22 / 28 / 40 / 56 / 80 / 96 px. Body 16–18. Hero 80–96 desktop, 44–52 phone.
- Weights: 400 body, 500 headlines, 600 buttons only.
- Letter spacing: −0.035em at 56px and above, −0.02em at 28–48px, 0 below.
- Line height: 1.04 display, 1.5 body.
- Labels are sentence case, never uppercase or spaced out. Numbers use `tabular-nums`.
- The "X. Y." slogan pattern appears once, in the hero.

## 4. Space, shape, layout
- Spacing and component sizes are multiples of 4px. Section padding 128–160px desktop, 80–96px phone.
- Corners: 4px badges, 6px buttons and inputs, 10px cards and code blocks, 14px app window. Inner corner = outer corner − padding. No pills.
- Container: 1200px max (`--width`), side margins `--inset`. At 1920 only the margins grow.
- Depth from surface steps and hairlines. No drop shadows.
- No two sections in a row share a layout.
- Anchors scroll to 80px below the top (`scroll-padding-top`).

## 5. Components
**Nav.** Fixed full-width bar, 60px, `rgb(8 9 10 / .82)` with a 12px blur and a bottom hairline. Wordmark left; Product, Models, Pricing, Guides centred; the primary action right. On phones: wordmark, primary action and a menu button that opens a solid `--surface-1` panel. No sound control in the nav.

**Buttons.** `.button.primary`: `--ink` fill, `--canvas` text, 44px tall, 6px corners. `.button.secondary`: `--surface-2` with a `--line-strong` border. Hover changes colour only; press scales to .96; focus shows an instant 2px accent ring. One primary action per screen; it may appear in both nav and hero.

**Segmented control.** `--surface-3` track, 8px outer and 4px inner corners. The selected segment is `--surface-2` with a hairline and a 2px accent underline. Native radio inputs.

**App window.** `--surface-1`, 14px corners, 1px `--line` border. Header: thread title plus "Example conversation · prepared replies" in `--ink-3`. Desktop shows a thread list on the left; phones show the thread only.

**Handoff divider.** Mono, `--ink-3`, sitting on the thread line: "Switched to <family> · carried: <the concrete facts that survived>". Never a token count, a speed or a generic "context carried".

**Price table.** One table, two plan columns, rows aligned. Pro column on `--surface-2` with the 1px accent top line. One action row under the table (§9).

**Ticket.** Flat, no tilt or hover lift. Appears inside the Fast reply and at the finale only.

## 6. Homepage, in order
1. **Hero** (`#home`, `#intro`). Headline "Switch models. Keep the thread." Line: "Plan with one model, write with another. Your conversation comes with you." Primary "Try the demo" (`/studio`) and secondary link "See it switch" (`#preview`). The finished ribbon frame sits behind at .58 opacity; text sits in its empty centre.
2. **Workspace** (`#preview`). Heading, one line, then the full app window playing §6a. The visitor re-picks the model for the last turn.
3. **Thread** (`#overview`, `#models`). The guides strip, scrubbed by scroll: the plain ribbon is your conversation, and each guide is a model family that gives it a new finish (Frontier matte, Fast polished, Open weights black). Four columns line up under the strip: Your conversation, Frontier, Fast, Open weights.
4. **Uncensored** (`#modes`). The guard shot, scrubbed by scroll: the shutter opens and a red line of light falls on the ribbon. Text on the empty left: a short red rule, "Uncensored", what it is, the responsibility notice and the Acceptable use link.
5. **Plans** (`#plans`). The table from §5.
6. **Finale** (`#cinema`). The pull-back from rain on the roof to the Rain Room exterior, scrubbed as the section rises into view, ending on the exterior still. "You made it rain." with "Try the demo" and "Take your seat" (opens the film).
7. **Footer.** Brand, links in four groups, copyright.

## 6a. Workspace transcript (prepared text)
- You: What if I opened a cinema that only runs when it rains?
- Frontier: Start with a 40-seat indoor room. Watch the forecast, release tickets the morning rain is due, and offer a refund or first pick on the next rainy night if it stays dry.
- Switched to Fast · carried: 40 seats, morning ticket release, refund rule
- You: Give it a name and write the invitation.
- Fast: The Rain Room. Forty seats. One screening. Doors open with the first drop. (the ticket renders below)
- Switched to Open weights · carried: 40 seats, $12 ticket, refund rule
- You: Turn the booking rules into code.
- Last reply, re-pickable:
  - Open weights (default): the tested `createScreening` function.
  - Frontier: "Three rules cover it. A guest holds one seat at most, bookings stop at 40, and a dry night refunds each guest $12 once. I'd write tests for those three before any code."
  - Fast: a two-line version (`canBook`, `refundIfDry`).

## 7. Imagery and motion
- Media: `public/motion/reveal-1920.mp4` (hero, 4.4 s), `guides-1280/` (319 frames), `guard-1280/` (107), `pullback-1280/` (208). 4K upscales add `-1920`/`-3840` folders later.
- Hero film plays once, muted, on the first visit in a tab. The headline fades in at 1.9 s while the ribbon clears the centre. Returning visits, reduced motion, a section link or a slow start show the still and the text at once.
- Scrubbed shots never pin the page. Progress follows the section's position in the viewport.
- Robot: not on the homepage. Its frames stay in `public/motion/robot-*`.
- Motion budget: 150 ms feedback, 250 ms state changes, 400 ms entrances, one curve `--ease`. Only transform and opacity animate. No loops, no hover lifts, no tilt.
- With reduced motion every shot shows its final frame as a still. The page must look finished with all motion off.

## 8. Copy
- Use this product's own nouns. Every headline must fail the "swap in a competitor's logo" test.
- No hype words, no exclamation marks, no "AI-powered".
- Draft status lives in one terms line under pricing and on the policy pages.

## 9. Owner inputs and the defaults used until answered
| Input | Default |
|---|---|
| Primary action | "Try the demo" → `/studio` |
| Sign-up or waitlist destination | none, so pricing has one action row (Try the demo, Billing details) instead of per-plan buttons |
| Allowance sizes and billing interval | rows say "Monthly allowance" vs "No allowance cap"; the terms line says sizes and the interval come before sales open |
| Model and provider names | categories only (Frontier, Fast, Open weights) |
| FAQ | omitted |

## 10. Banned
Scroll gates and intro screens · scroll-jacking and pinning · robots and mascots on the homepage · glass except the nav · gradient text · glows and colour blobs · decorative wavy lines · coloured left-border callouts · floating pill nav · pill shapes · pure `#000` page background · emoji icons · uppercase spaced-out labels · filled accent buttons · invented numbers, speeds, quotes or logos · fake telemetry or streaming · extra font families.

## 11. Workflow
- One page at a time. After each page: screenshots at 390, 768, 1280, 1440 and 1920, fix the worst three problems, typecheck, build, commit, then wait for the owner's go-ahead.
- Order: homepage, `/studio`, `/guides`, `/about` (the robot's one appearance), `/help`, policy pages.
