---
version: alpha
name: VRINDEL
description: Proposed direction for fork-1-vrindel. Folding steel lettering above one editable conversation.
colors:
  stage: "#000000"
  ink: "#F4F7FC"
  blue: "#90CCFF"
  paper: "#F1F2EE"
  paper-ink: "#151719"
  paper-muted: "#555B60"
  paper-rule: "#C6C9C6"
  primary: "#1452C8"
typography:
  mark:
    fontFamily: Michroma
    fontWeight: 400
    fontSize: 16px
    letterSpacing: 0.045em
  title:
    fontFamily: Instrument Sans
    fontWeight: 530
    fontSize: 66px
    lineHeight: 1.04
    letterSpacing: -0.045em
  summary:
    fontFamily: Instrument Sans
    fontWeight: 510
    fontSize: 40px
    lineHeight: 1.2
    letterSpacing: -0.03em
  reply:
    fontFamily: Instrument Sans
    fontSize: 24px
    fontWeight: 480
    lineHeight: 1.32
    letterSpacing: -0.022em
  body:
    fontFamily: Instrument Sans
    fontSize: 16px
    fontWeight: 450
    lineHeight: 1.45
  label:
    fontFamily: Instrument Sans
    fontSize: 14px
    fontWeight: 450
    lineHeight: 1.45
spacing:
  measure: 1240px
  gutter: 24px
  target: 44px
rounded:
  control: 5px
motion:
  model-switch:
    duration: 200ms
    timingFunction: cubic-bezier(0.16, 0.82, 0.26, 1)
components:
  try-demo:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.stage}"
    rounded: "{rounded.control}"
    height: "{spacing.target}"
  stage-link-hover:
    backgroundColor: "{colors.stage}"
    textColor: "{colors.blue}"
  reply:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-ink}"
    typography: "{typography.reply}"
  note:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-muted}"
    typography: "{typography.label}"
  thread-line:
    backgroundColor: "{colors.paper-rule}"
    width: 1px
  selected-model:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.primary}"
---

## Overview

VRINDEL is a guided preview of switching AI models in one conversation. This design for `fork-1-vrindel` makes the same idea visible twice. In the title, **MODELS** changes while **KEEP THE THREAD.** stays still. In the example, the answer changes while the brief stays put. The demo uses prepared replies and local calculations.

[Open the interactive study](design/vrindel/preview.html) and choose **Compare artwork** to inspect the six poses. Use **A · Headline** for the homepage. It explains the product in the space the wordmark alone would occupy. The study covers the opening and the example. Keep its frame picker and study footer out of the shipped page.

## Colors

Give the lettering a black stage that meets its black margins without a seam. Cut directly to warm white paper for the conversation. Keep the paper through the model list, plans and footer. Both surfaces belong on the same page.

Carry the single blue wire into the selected model’s underline. Use pale blue for focus on black and deep blue for focus on paper. Keep the price, plan names and ordinary links in ink. The pale rule connects turns and separates rows. It carries no meaning by itself.

## Typography

Use the [finished headline](design/vrindel/headline/03-set.png) as the reference for the title. Each broad face folds over thinner steel leaves. A black bearing sits in the crook of the K and a silver bearing ends each sentence. Preserve the open counters, the word spaces and both stops. Keep the two outside strokes of the M visible throughout the turn.

Keep **Switch models. Keep the thread.** as one real heading in reading order. Give the art an empty text alternative. When the art fails, forced colors are active or the lettering becomes hard to read, show the live heading. Keep it legible before media decodes.

Use the local Instrument Sans for every working control, answer and reading page. Set the answer a step larger than the plan. Keep counts and prices tabular. Use Michroma for the small VRINDEL signature and stub. The ticket can carry its existing italic title. Keep brushed metal out of paragraphs, navigation and prices.

## Layout

| Area | Wide screen | Narrow screen |
| --- | --- | --- |
| Header | Align the V and name with the left edge of the headline. Put Models, Plans and Try demo at the right. Scroll the header away with the page. | Keep the brand and Try demo on one line. Retain Models and Plans as named sections below the example. |
| Title | Set the two lines flush left across the measure. Let the wire reach both window edges. Put one sentence beneath. | Retain the whole line width and trim the black space above and below. Use the settled pose. |
| Example | The ticket and its inputs take about two fifths of the width. Align the ticket’s top with the opening answer on the right. | On tablets put the controls beside the ticket. On phones shorten the ticket to a strip, then place the paired controls above the thread. |
| Reference material | Follow the example with model families, fewer filters, proposed plans and a compact footer. | Keep the same order. Use rows with native disclosure controls for additional detail. |

On short laptops, take space from the black margins and section padding first. Keep the model selector and the first complete answer visible at 1280 × 720. At 390 × 844 the ticket, both values, selector and default reply should fit without a preliminary swipe. At smaller sizes let the page grow naturally.

## Elevation & Depth

Let the metal supply the depth. Keep the working area flat and use a line through the turns instead of stacking bubbles on translucent panels. The only image within the example is the Rain Room exterior printed on the ticket. Keep the ticket level, with a perforated price stub. Leave the robot portrait, colored eye and four-sided ribbon frame out of the reading path. Their joints, folded blades and fine blue line now form the type.

## Shapes

Use the control radius for buttons, the follow-up selector and the ticket edge. Reserve circles for the physical bearings, the perforations and the two points on the conversation line. Use a straight underline and native radio selection for the chosen family.

## Motion

Follow [the H3 shot brief](ANIMATION.md) for the single title movement. Offer **Play title** next to the caption only when the film exists. The title stays readable at rest, during the turn and on the first visit. Never make scrolling, waiting for a download or enabling sound a condition of reaching the example.

Move only the underline when the visitor changes models. Replace the prepared answer immediately and announce the complete answer once. Leave the original plan, selected question, values, focus and scroll position in place. With reduced motion, place the underline immediately and use a still.

## Components

### First screen

Use the line “Choose a different AI model for the next reply without repeating your brief.” Keep **Try demo** as the primary action. On the homepage it leads to the working example at `#preview`. From other pages it leads to `/studio`. Keep the home link, skip link and existing section destinations usable, including old intro links that now land on the readable title.

### One editable conversation

Show **Prepared replies** beside the first turn. Match the studio’s range of 20–100 seats in steps of four and $4–$32 per ticket in steps of two. Reflect edits in the ticket price, plan and answer together.

| Turn | Initial content |
| --- | --- |
| Frontier | Sell 40 seats at $12 each. The film starts when it rains. |
| You | Write the invitation. |
| Reply with | Frontier, **Fast**, Open weights |
| Fast | Join us at The Rain Room. Doors open with the first drop. Just 40 seats at $12 each. |

Offer “Estimate ticket sales.” and “What if it stays dry?” in the same question control. For a quick check, set 44 seats at $14. A sellout brings in $616. Frontier can compare that with $462 at three-quarters attendance, Fast can give the multiplication, and Open weights can explain the capacity cap. Changing the model alone must never change the total.

### Models and plans

Use a single list of jobs the visitor has just seen. Pair Frontier with comparing outcomes, Fast with a short invitation and Open weights with the booking rule. Describe the separate fewer-filter option in plain text near the list. Keep the responsibility notice and link to `/acceptable-use`.

Label the comparison **Proposed plans**. Align Core ($10) and Pro ($30) against shared rows for model families, the separate option and planned API access. Only Pro lists the API. Follow the comparison with **Try demo** and **Billing details**. Keep billing intervals, usage promises, named providers, signup and purchase actions off the page until confirmed and available.

### The rest of the site

Keep the Rain Room film optional at `#cinema` and identify it as the example’s film. Offer playback and sound controls there. Keep sound off until requested, preserve pause, retry and Escape, and return focus to the trigger when the film closes. End with the product links.

Share the same question, inputs and family names with `/studio`. Keep guides, about, help and policy pages on paper, in a single readable column with real headings. Preserve draft notices. Match help and storage copy to the eventual playback behavior before publishing.

## Do's and Don'ts

- Make the next reply visibly different and keep the previous turn stable. A model selection belongs to the visitor. Scrolling cannot change it.
- Keep the example honest about local calculations. Omit pretend streaming, performance readouts and account controls.
- Preserve keyboard operation, a visible focus ring and usable text at enlarged sizes. Verify that the title can fail to load without taking the demo with it.
