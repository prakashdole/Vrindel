# Motion proposals

## VRINDEL · fork-1-vrindel

**Shoot A first.** In “Switch models. Keep the thread.” only the word **MODELS** turns. The rest of the sentence stays put, including the fine blue wire behind the second line. The viewer sees what changes and what survives the switch.

**B is an alternative title for the same slot.** The name turns to solid metal while the product promise remains live text below it. Use one film per page. Keep the existing ribbon film available in the optional cinema.

These are two sets of original ChatGPT ImageGen stills and a MiniMax H3 production brief. The times below are editorial targets. No H3 video has been rendered for either set.

### A · The headline

| 01 · Open | 02 · Turn | 03 · Set |
| --- | --- | --- |
| [![MODELS is open, with six ribbed letters](design/vrindel/headline/01-open.png)](design/vrindel/headline/01-open.png) | [![M and O have silver faces and the D is turning](design/vrindel/headline/02-turn.png)](design/vrindel/headline/02-turn.png) | [![Both lines have fully seated metal faces](design/vrindel/headline/03-set.png)](design/vrindel/headline/03-set.png) |
| [First frame](design/vrindel/headline/01-open.png) | [Middle reference](design/vrindel/headline/02-turn.png) | [Last frame and poster](design/vrindel/headline/03-set.png) |

**MiniMax H3 prompt**

```text
One uninterrupted orthographic studio shot on pure black. The same two lines
of metal type remain legible from the first frame to the last.
SWITCH MODELS.
KEEP THE THREAD.
Only the six letters of MODELS move. Everything else is absolutely fixed.
At first those six letters are made of fine edge-on spring-steel leaves.
The upper M has two full-height outside legs. Its hinged leaves take up a
little tension, then roll forward into a satin silver face. Pass that
movement to the O, then around the bowl of D. Halfway through, M and O are
solid, D is turning and E L S are still open ribs. The three bars of E
seat in order. L closes at its heel. The last curl of S presses flush.
One narrow white reflection travels with the rotating metal and stops.
Hold completely still for the last half second. Fixed outlines, baseline,
letter spacing, exposure and camera. Lock SWITCH, both periods, the entire
bottom line and the straight blue filament behind it. Keep the counters
of O, D and R open. No cuts, zoom, focus drift, additional text, glow,
particles, liquid morph, fading letters, speech or music.
```

**Final cut · 2.4 seconds**

| Time | Action |
| --- | --- |
| 0.00–0.16 | Already readable. The first reflection tightens against the M pivot. |
| 0.16–1.08 | M and O close in succession. Reach 02 as the right edge of D rolls over. |
| 1.08–1.98 | Finish D, then E, L and S. The S takes the longest to settle. |
| 1.98–2.40 | Hold 03. Let the real poster take over without a flash. |

**Protect the words.** Composite the moving region over the 03 plate. On the common canvas below, allow motion only inside x = 760–1498, y = 310–470. The gaps before M and after S give room for a fine matte. Keep the full stop separate. Never ask H3 to redraw a webpage. If an intermediate letter changes identity, reject that take.

### B · The wordmark

| 01 · Open | 02 · Turn | 03 · Set |
| --- | --- | --- |
| [![VRINDEL formed by thin, edge-on steel leaves](design/vrindel/wordmark/01-open.png)](design/vrindel/wordmark/01-open.png) | [![A twisted diagonal on N separates solid VRI from ribbed DEL](design/vrindel/wordmark/02-turn.png)](design/vrindel/wordmark/02-turn.png) | [![VRINDEL in brushed metal with three bearings and one blue wire](design/vrindel/wordmark/03-set.png)](design/vrindel/wordmark/03-set.png) |
| [First frame](design/vrindel/wordmark/01-open.png) | [Middle reference](design/vrindel/wordmark/02-turn.png) | [Last frame and poster](design/vrindel/wordmark/03-set.png) |

**MiniMax H3 prompt**

```text
Locked frontal product photography. One word, VRINDEL, seven capitals
V R I N D E L, on a seamless black field. A taut blue filament is fixed
behind the type and passes through the gaps from edge to edge. The word
is already completely legible. First the small bearing in the valley of V
takes up tension. Successive leaves of black spring steel tilt about their
own long axes and nest into one brushed titanium face. R closes around
its pivot and the single straight I turns. At the halfway point V R I
are silver, the diagonal of N is twisting within its own outline, and
D E L still show fine silver-edged ribs. Continue along the curve of D,
seat the bars of E, then latch the foot of L at the last round bearing.
A softbox reflection follows the turning planes. Stop at the exact solid
reference and hold for half a second. No letter moves along the wire.
Keep all three pivot centers, spacing, silhouettes, black margins, wire
height, lighting and camera fixed. No extra lettering, logo, floating
parts, movement of the whole word, zoom, cuts, sparks, haze, speech or music.
```

**Final cut · 2.4 seconds.** Start with a short preload at V. Land the turn of N at 1.08 s. Let the last bearing close at 1.98 s. Hold to the end. The small VRINDEL name in the header can yield to the V symbol while the large word is visible. Keep “Switch models. Keep the thread.” as a separate HTML heading.

### H3 handoff for either shot

1. **Pick one folder.** The PNGs are clean pictures without browser chrome. All coordinates below use the upper-left corner as the origin. Trim only the black margins on import. Use the same **1664 × 936** frame for all poses, with no stretching or automatic reframing.

   | Source | Native pixels, 01 / 02 / 03 | Crop origin, 01 / 02 / 03 | Registered wire row |
   | --- | --- | --- | --- |
   | A · headline | 1670 × 941 / 1670 × 942 / 1672 × 941 | (4, 2) / (4, 2) / (4, 3) | 561 |
   | B · wordmark | 1671 × 941 / 1670 × 941 / 1672 × 941 | (4, 2) / (4, 2) / (4, 3) | 449 |

2. **Condition the shot.** In a three-reference workflow, load 01, 02, 03 in that order and paste the matching prompt. Treat 02 as a pose guide unless the tool explicitly supports timed keys. For the first/last workflow used by the original ribbon renders, start with 01 and 03 as the two keys. Compare the output with 02. Never append B to A.
3. **If the middle drifts**, split the shot. Generate 01 → 02 using only the first half of the action, stopping on the photographed turn. Generate 02 → 03 starting there, with only the remaining letters moving. Remove any internal hold and the duplicate join frame. Match velocity through the join. A dissolve will double the thin edges.
4. **Use the previous ribbon job as a starting point.** Its request used `fl2va`, keyframe indices `0` and `-1`, a 4-second target, 768 short edge, 50 steps, exact quality and maximum output quality. Those are historical settings. Measure the decoded result before retiming. Fit the entire word if the output aspect differs and pad with black. Keep the wire straight.
5. **Review before upscaling.** Inspect every letter at normal speed and frame by frame. Check M for both stems, R for a clear bowl, I for a single stem, both periods in A and the N diagonal in B. Watch for a moving baseline, dancing edges, joints that multiply, a kink in the cable or a grey rectangle around the shot. Reject any take that loses spelling, even briefly.
6. **Finish.** Trim and retime the approved motion. If following the previous RIFE → SeedVR2 process, check the thin ribs again after each pass. Reapply the protected still areas at final size. Keep a silent 16:9 master, a lightweight web encode and the exact final still. At 60 fps the 2.4-second edit is 144 frames, including its hold. Keep the master out of the page's initial download.

### On the page

- The page opens with readable text, navigation and a working example. Normal scrolling always works. Start a silent, inline, single play only if the opening pose is ready before first display. If the finished poster has already appeared, keep it there. Never rewind it on hydration.
- Once an approved film exists, offer **Play title** beside the caption. An explicit play can start at 01 even after the poster has appeared. Keep the poster up until the first frame is decoded. Allow **Stop** to restore 03 and **Replay title** after the cut. On failure keep the title readable and leave the example usable. The [design study](design/vrindel/preview.html) uses that space to compare stills.
- For A, the active type fits inside the middle 32–69% of the picture height. For B, allow 31–65%. Trim empty space vertically for the masthead and retain the entire width. Avoid a portrait rotation. At small sizes use the still or the live heading. Keep the wording available once to assistive technology.
- A user choosing a model gets the new prepared response immediately. Move the selection underline once and keep the previous message and two numbers still. Do not replay the film for each click. For reduced motion, data saving, playback failure or a slow connection, show the poster. Missing poster or forced colors should expose normal text.

<details>
<summary>ChatGPT ImageGen prompts for rebuilding the stills</summary>

Use the supplied PNGs for exact matches. These condensed art directions describe how to reconstruct the two families, starting with the final poses. The material references are the project's [ribbon](public/motion/ribbons60/assembly-1280/266.webp), [robot joints](public/motion/robot-680/124.webp) and [sketch](public/motion/sketch.webp).

| Image | Inputs and instruction |
| --- | --- |
| B03 | Use the ribbon and robot for materials. Photograph “VRINDEL” straight on, in seven bold, wide geometric capitals occupying most of a black 16:9 canvas. Fold brushed silver titanium over black spring-steel leaves. Expose small bearings at V, R and L. Run one fine straight cobalt filament behind the word at mid-height. Keep the I simple. No other subject. |
| B01 | Edit B03 using the sketch as an edge reference. Turn the broad faces edge-on to expose silver contours and dark ribs within the same letters. Preserve the pivots, silhouette and wire. |
| B02 | Combine the poses of B01 and B03. Close VRI, twist the diagonal inside N, leave DEL as open ribs. Lock the camera. |
| A03 | Re-set B03 as “SWITCH MODELS.” above “KEEP THE THREAD.” in matching capitals. Align left, use round steel bearings for both periods and pass one wire behind only the lower line. |
| A01 | In A03, show only MODELS in the ribbed state of B01. Retain both vertical outer stems on the M, two diagonals and the central pivot. Freeze the rest of the picture. |
| A02 | Between A01 and A03 close M and O, turn the arc of D, leave ELS open. Match every other letter to A03. |

</details>
