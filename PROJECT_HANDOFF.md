# VRINDEL / Model Router project handoff

## VRINDEL redesign · 13 December 2026

The active site is VRINDEL. The earlier ABCDE notes below are historical. The original site, runtime media and tests are preserved locally at Git tag `before-vrindel` (`faf72b0`). Use `git diff before-vrindel HEAD -- app scripts` to inspect changes. The source renders, local skills and caches are outside this repository. This handoff and the initial history contain local infrastructure details. Keep them private.

- Run `npm run build`, `npm run typecheck` and `npm run start -- --hostname 127.0.0.1 --port 3000`. With Playwright available to Node and the server running, use `node scripts/check-landing.cjs` and `BROWSER=webkit node scripts/check-landing.cjs`. Set `NODE_PATH`, `PLAYWRIGHT_BROWSERS_PATH` and `SITE` if necessary.
- Start at `/#intro` to play, scroll or skip the ribbon. The session preference `vrindel:unfolded` takes returning visits in this tab to the hero. Direct entries include `/#home`, `/#overview`, `/#preview`, `/#models`, `/#modes`, `/#plans` and `/#cinema`. Reduced motion uses a static hero and manually started film.
- The header opens `/guides`, `/about`, `/help` and `/studio`. The studio uses prepared replies and local calculations. There are no live model requests, accounts, checkout or API endpoints. Use version-independent categories in product copy. The model examples live in `app/families.tsx`, with the separate Uncensored option in `app/page.tsx`.
- The three ChatGPT-generated Rain Room scenes in `public/cinema/` have upscaled 3840×2160 landscape or 2160×3840 portrait masters and smaller responsive copies. The screening is a muted 1600×900 encode of the existing ribbon videos. The scroll animation still uses the original WebP frames and the opt-in ambient soundtrack.
- Text in `app/[policy]/page.tsx` is draft only. Confirm operator, contacts, markets, ages, actual provider terms, data transfers, logging, training, retention, rights handling, commercial terms, cancellation, refunds and complaint channels before launch. Review the exact notices for the jurisdictions served. Prices, access levels and usage allowances are proposed. No jurisdiction or compliance status was assumed.

Research references for the draft notices include [India’s Digital Personal Data Protection Rules](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf), [India’s Consumer Protection (E-Commerce) Rules](https://consumeraffairs.gov.in/public/upload/files/E%20commerce%20rules_1732703966.pdf), [ICO privacy notice guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-be-informed/), [FTC guidance on AI privacy commitments](https://www.ftc.gov/policy/advocacy-research/tech-at-ftc/2024/01/ai-companies-uphold-your-privacy-confidentiality-commitments) and [European Commission AI transparency guidance](https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act).

## Historical ABCDE handoff

Prepared on 13 December 2026 for a new Codex chat. The working directory is `/Users/apple/Documents/Projects/Model Router`. This document records the product brief, approved direction, actual implementation, asset history, and unfinished work. Inspect the live workspace before acting on status-sensitive details.

## 13 December update after the glass redesign

The earlier design notes below describe the previous version. The ribbon and robot assets are unchanged. The current site uses a floating glass navigation bar, Manrope headlines, Michroma branding, a model explorer and a side-by-side phone comparison.

- Open `/#intro` to replay the ribbon or `/#home` to inspect the finished hero. A first visit starts at “Scroll to begin” or “Swipe up”. Once the hero is reached, a local flag named `abcde:ribbon-seen` lets subsequent visits to `/` start at the hero. Reduced motion goes straight to a static homepage.
- The sketch now reads “Plan with Astra. Write with Fable.” The new `/#preview` section lets visitors pick a follow-up to Astra's answer. All exchanges are scripted examples. No model endpoint, stored conversation, authentication or checkout is connected.
- Open `/#models` to inspect the catalog. An expanded example takes priority over scroll highlighting. Short screens let the list flow. The automatic red eye remains at `/#modes`, followed by “Compare plans” at `/#plans`. Commercial terms still need confirmation.
- The production build and TypeScript check passed. The updated Playwright checks passed in Chromium and WebKit at 375×667, 390×844, 1280×720, 1440×900 and 3840×2160, with additional navigation checks on desktop and mobile. These were browser simulations.

## What we are building

ABCDE is the working brand for a paid, multi-model AI chat product. The marketing promise is “Switch models. Keep the thread.” A visitor lands on a cinematic black website, learns why several models belong in one conversation, browses the model catalog, sees the separate uncensored option, and compares paid plans. The eventual chat should feel familiar and simple, with the product's own interface. Building the chat was deferred while the website was being designed.

The current code is a marketing site. Model names and capabilities are product planning inputs. Provider accounts, model endpoints, chat messages, retention and privacy behavior, subscriptions, payments, sign-in, and public API access still need implementation or confirmation. Treat all commercial copy as provisional until the owner confirms terms.

| Product area | Owner's brief |
| --- | --- |
| Models | Astra 6, Fable 5.1, Argan, GPT Soul 6.1, Opus, plus a separate uncensored model. The conversation included several spelling and version variants. Use the labels currently in the site until the owner confirms the provider names and model IDs. |
| Model switching | Keep the thread when switching. The website promises this experience. The mechanics of model routing and conversation context are future work. |
| $10 plan, shown as Core | Paid from the start. Intended to offer generous but finite allowances for Astra, Fable, Argan and uncensored chat. GPT Soul and Opus are described as unlimited. Current comparison cells say “Limited” or “Unlimited.” |
| $30 plan, shown as Pro | Unlimited usage across the advertised model catalog, including uncensored chat, with API access. Request, concurrency, and token throughput limits apply. Astra and Fable can generate more slowly. Confirm limits, API metering and inclusion details with the owner before selling. |
| Commercial details | No free tier or trial. Core and Pro are provisional labels. The billing interval, exact quotas and policies are unconfirmed. The site displays the two prices without inventing a monthly interval. |
| Uncensored option | A dedicated model with fewer content filters, offered on both plans. Marketing should describe it clearly and tell visitors they are responsible for their prompts and use of outputs. Current copy mentions possible explicit or inaccurate responses. The owner wants the site to show this automatically as visitors scroll. |
| FAQ and policies | The owner will provide the real FAQ questions. Placeholder FAQ was removed. Real policy, terms, privacy and support links can be added once their destinations exist. |

## Design decisions and current scroll sequence

The site uses a black background, graphite and silver metal, a blue eye for the standard story, and red for uncensored chat. Michroma is used for display type and Manrope for body copy. Both are local fonts in `app/fonts` with licenses. The owner repeatedly rejected an opening that felt like ordinary text on a black hero, square metal frames, and the early low-quality Blender clips. Keep the black invitation minimal and make the subsequent animation the focal point. It should feel mechanical and deliberate, with irregular strands around all four hero edges and a clear center for text.

1. **Opening invitation.** The initial view is pure black with centered “Scroll up.” Use native scroll to advance. The cue is also a link to the home anchor. The text compresses into a filament, which gives way to the full horizontal ribbon with mechanical bearings at each end. The owner explicitly wanted this gradual reveal. The ribbon should hold in that pose before the next frames start.
2. **Ribbon opens the homepage.** A sticky canvas follows the scroll through two shots. The strands twist, open, and settle around the edge. At the final frame the navigation and “Switch models. Keep the thread.” appear. The finished ribbon is the hero background. Sound is optional, starts off, and uses `ambient.m4a` only through the control. The robot belongs after the hero.
3. **Robot sketch to 3D.** After the homepage, a pinned robot appears as a mechanical line drawing. “From planning” starts as outlined text with a soft fill. The reveal expands from the blue eye while the text fills and “to perfection.” rises through a clipped baseline. The finished portrait holds facing forward. The owner explicitly removed the old paragraph about a launch plan, Fable's announcement, and an Opus second opinion, along with the extra model link in this scene.
4. **Model catalog.** “Pick a model.” and five details rows become readable before rotation begins. The heading and list pin, then the robot turns through the existing frames from 124 toward 1. Highlight each row in sequence. Native details provide example prompts and can be opened by mouse, touch, or keyboard. In this chapter only, example prompts remain. Reverse scrolling should return the robot to the same poses. The reported earlier defect was rotation beginning in the empty space between the sketch and the model list.
5. **Uncensored chat.** Scroll alone reveals the section. The robot holds its completed three-quarter pose with a small zoom. A radial mask blends a red-tinted copy of the eye area into the blue image. The metal stays neutral. The old Standard / Uncensored switch was removed. This site effect is a visual demonstration and has no relation to a visitor's eventual chat settings.
6. **Plan comparison.** Two grounded graphite panels with aligned rows for the same features. The $30 panel uses a subtle blue accent. Stills from the existing assembly animation distinguish the plans. The latest headline is “How much room do you need?” Layout stacks on phones. The local preview has informational plan cards, with the compare link bringing visitors here.
7. **Closing mark.** Footer links for Models, Uncensored chat, Pricing, and Back to top, followed by a full-width ABCDE mark and thin strands echoing the opening. Add approved links and questions when the owner supplies them.

## Code and architecture

- Next.js 16.4.5 App Router, React 19.3.1, TypeScript 5, plain CSS, and native browser APIs. No animation library, backend, external asset CDN, or video player is required for the scroll effect.
- `app/page.tsx` is the client entry point. It contains Entrance, Catalog, Story, Plans, and the sound control. Sections use the anchors `#intro`, `#home`, `#overview`, `#models`, `#modes`, and `#plans`.
- `app/motion.ts` owns scroll timing, masks, sticky chapter measurements, the entrance transform and its damped scroll position, model highlights, and eye reveal. It uses passive scroll events plus requestAnimationFrame and measures on resize or ResizeObserver changes. Start with the real code if adjusting timing. The December design proposal uses approximate percentages, while the implementation measures actual section positions.
- `app/sequence.ts` maps scroll positions to responsive WebP frames and paints them to canvas. It prefetches ahead, bounds decoded cache sizes, and picks the closest ready frame. There are 266 assembly frames followed by 14 blended scroll positions and 266 reveal frames, for 546 positions backed by 532 distinct frames per size. The dissolve blends the end of assembly with the first reveal frame to smooth a slight pose and lighting discontinuity.
- Ribbon motion uses up to 1920-wide images during movement. On large screens it requests the currently settled position at 3840 width after 140 ms, except in the dissolve. Mobile selects a suitable smaller sequence. Preserve this behavior unless a measured replacement is better. The scroll animation follows input and will skip positions if someone scrolls faster than the browser can paint.
- `app/style.css` contains the responsive layout, sticky sections, reduced-motion and scripting fallbacks, visual treatments, and typography. `app/tokens.css` holds colors, type families, and spacing. `app/layout.tsx` loads local fonts and page metadata. `next.config.ts` disables the dev indicator and sets cache headers for `/motion/`.
- The reduced-motion path shows a static homepage and readable chapter content. It avoids scrubbed transitions. Direct links should go to the corresponding section. A reload on the plain root resets to the black opening.
- `scripts/check-landing.cjs` is the existing Playwright regression check. It covers the blank entrance, formation, frame scrubbing through the bridge, final hero, caption/robot timing, catalog details, automatic red effect, compare link, and reduced motion. It tests 1440×900, 390×844, and 3840×2160. Chromium and WebKit passed on 12 December after the redesign, as did typecheck and production build. Typecheck was run again for this handoff. Physical-device performance is unverified.
- `AGENTS.md` says to read the relevant guide bundled under `node_modules/next/dist/docs/` before changing framework code. The larger coding guidelines were provided in the prior chat. The project carries 269 local skill files in `.agents/skills`. Hallmark, UI UX Pro Max, and fixing-motion-performance informed earlier work. The Mac preview used Chromium and WebKit via Playwright.

### Running the site

From the project directory, use `npm ci` if dependencies are missing, then:

```sh
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open `http://localhost:3000/`. At handoff the old dev server was stopped and port 3000 did not answer, even though an in-app tab still showed that URL.

```sh
npm run typecheck
npm run build
```

For browser tests, the script uses a separately installed Playwright package. Set `NODE_PATH` to the corresponding node_modules directory. The previous Mac test used `/Users/apple/.npm/_npx/60a52e7112dd5cf5/node_modules`. Run `node scripts/check-landing.cjs` with the site running. Set `BROWSER=webkit` for the other engine and set `SITE` to change the default localhost URL. Prior WebKit binaries were in `/tmp/ribbon-site.bl7v16eO/browsers`. Paths under `/tmp` and npm caches can disappear, so reinstall the browsers as needed.

## Media inventory and provenance

| Path relative to the project | Contents and relationship to the current site |
| --- | --- |
| `public/motion/ribbons60/assembly-{1280,1920,3840}/` | Active entrance sequence. Each size has numeric filenames `1.webp` through `266.webp`. Assembly images 85 and 162 at width 1280 also appear on the plan cards. |
| `public/motion/ribbons60/reveal-{1280,1920,3840}/` | Active opening sequence, 266 frames per size. Frame 266 is the exact hero end pose. Together the six directories contain 1,596 WebPs, about 293 MiB. |
| `public/motion/robot-{680,1120,2194}/` | Active robot images. 124 frames each, 372 WebPs total. 124 is the frontal blue pose and 1 the final angled pose. Derived web images were cropped and flattened against black. |
| `public/motion/sketch.webp` and `public/motion/ambient.m4a` | Active drawing and user-controlled sound. |
| `design-references/h3-renders-4k/03-ribbons-assembly-4k60.mp4` | Final assembly video export, about 28 MiB. H.264, 3840×2160, 60 fps, 266 frames. Matches the active web sequence. Include as a deliverable when requested. |
| `design-references/h3-renders-4k/03-ribbons-reveal-4k60.mp4` | Final reveal export, about 52 MiB, same dimensions and frame count. The site uses WebP sequences for scroll control. |
| `/Users/apple/Downloads/robot-frames/` | Canonical external robot source, about 523 MiB. Contains 124 numbered PNGs, `2d sketch.png`, and `recombined-reverse-24fps.mov` (HEVC, 2194×3070, 24 fps, 124 frames). This directory is outside the project and a Git push from the project cannot include it automatically. |
| `public/motion/assembly-*`, `public/motion/ribbon-*` | Superseded 107-frame-per-shot web sequences. Keep distinct from the active `ribbons60/` namespace. |
| `design-references/h3-renders-4k/Frames/03-ribbons-*`, `Originals/`, `03-ribbons*.mp4`, `ABCDE-Ribbons-4K.zip` | Prior ribbon frame masters, alternate cuts, and archival bundle. The ZIP alone is around 1 GiB. These belong to the chosen ribbon family but some are obsolete for the live site. Do not confuse the old full and short cuts with the two 60 fps exports. |
| `design-references/h3-intro/`, `h3-renders/requests/` | Image references and video generation prompts/settings. The requests folder includes the chosen assembly and reveal prompts as well as rejected options. Review metadata and remove private identifiers or secrets before publishing. |
| `design-references/emblem-motion/`, `h3-renders/`, other files in `h3-renders-4k/` | Intermediate videos and rejected ideas, including Talons, Vault, and comparison reels. They were present at handoff. Inspect file contents and usage before cleanup. |

### How the media was produced

- The owner created ten reference angles using ChatGPT image generation and passed them to MiniMax H3. The existing 124-frame robot turn is the approved result of that workflow. The website uses the owner's drawing and blue robot frames. A separate red media file was mentioned but was not found in the inspected source folder. The current red effect is made from frame 1 with a localized CSS mask and hue adjustment.
- Early procedural Blender intro tests looked too simple to the owner. The owner preferred generated mechanical details and chose the Ribbons concept from the image and video iterations. Talons and Vault were discarded for the website. The owner explicitly rejected TRELLIS 2 for this project. Use the existing media or the established image-to-video workflow if more shots are needed.
- MiniMax H3 FL2VA generated the original 24 fps ribbon shots using detailed descriptions and first/last reference images. Full BF16 was used for H3. The source was about 1344×768. The user originally asked for native 4K, but the available outputs reached 4K through upscaling. Keep that distinction when handing over or marketing the files.
- RIFE 4.26 generated intermediate frames to turn each 107-frame source into 266 frames at 60 fps. SeedVR2 7B Sharp FP16 then upscaled them. The export pads 3780×2160 to 3840×2160 and encodes H.264 masters and responsive WebP stills. Archive checksums and frame counts were verified during transfer. The recorded nine-second visible-browser test on a 4K-sized viewport showed 216 positions with 4K drawn during motion and 503 with adaptive 1080p motion plus 4K on settle.
- The AWS RTX PRO 6000 Blackwell processed assembly. The GCP A100 processed reveal. The first full-shot AWS export ran out of system RAM late in saving, so the successful runs used 100-frame chunks and 8-frame overlap/context. The MiniMax service was temporarily unloaded on AWS for GPU memory and restored afterward. Its liveness endpoint last returned 200. The A100 last showed 0% utilization and zero GPU processes after export. No current cloud state was checked for this handoff.
- If GPU access becomes relevant, the historical AWS instance is `i-01f1ad57207a22066` in Oregon `us-west-2d`, called out under the prakash account and accessed through the local `optimus-cpu` CLI profile. The GCP instance is `a100-spot`, project `cs-project-4akjv47h`, zone `us-east4-c`, accessed via `gcloud compute ssh ... --tunnel-through-iap`. Remote folders were `/opt/dlami/nvme/abcde-4k.X7dE7O/smooth` and `~/ribbons60` respectively. Ports, Spot availability, public IPs, running processes, and billing may have changed. Existing exports are local, so the website and GitHub upload do not require either GPU. Keep credentials, private keys and machine-specific details out of any public repository.

## Design research

- `design-references/2026-11-05/README.md` and `2026-11-06/README.md` hold the earlier Safari references and screenshots. `design-references/2026-12-12/README.md` contains the redesign proposal and follow-up research. `.hallmark/shots/` contains local captures from earlier preview stages.
- Reference ideas the project used include Apple's single-product silhouette with brief copy, Fusio's mechanical close-ups and disciplined section sequence, Linear's aligned pricing comparison, Resend and Vercel's split between the plans and details, and Baseten's link groups above an oversized wordmark. The December review went from top to footer on the local site, Apple AirPods Max, Fusio at desktop width, Linear pricing, Resend pricing, Vercel pricing, and Baseten. Other inspiration galleries were sampled. Treat the references as examples of layout and timing and keep ABCDE's own assets and identity.

## Pending GitHub upload and local video cleanup

The earlier user request to push the whole active project to their GitHub and remove unused project videos was interrupted. The latest request was to prepare context for a new chat. On 13 December, the project had no `.git` directory or remote, and authenticated `gh` showed the active account as `prakashdole`. A listing of the first 50 repositories found no names matching ABCDE or Router. A repository may exist under another name. The old videos still exist locally. No upload, repo creation, or deletion was performed in this handoff.

Carry forward the owner's instruction to publish only the implementation and media in use, including all robot and ribbon frames and the associated video exports. The user also wants to keep the selected Ribbon material and remove discarded videos from their machine. Read “every video” together with the later “only upload what we are using right now.” Do not publish the rejected tests. The active robot and ribbon videos are intentional deliverables even though the website plays the corresponding image sequences.

1. Check for a matching remote or existing repository before creating one. No public visibility was requested. A new private repo is the conservative default if no destination exists.
2. Inspect code and assets for personal data, secrets, internal infrastructure details, and unnecessary caches. Exclude `node_modules`, `.next`, build caches, scratch research, obsolete web frames, unrelated downloads, and archive duplicates. Keep this internal handoff out of any public repository. `.gitignore` currently only handles `node_modules`, `.next`, and TypeScript build info.
3. Prepare an explicit upload manifest. Active web assets are the 60 fps ribbons, all three robot sizes, sketch, and ambient audio. The two final local 4K60 videos are each below GitHub's standard single-file limit. The robot source PNGs and MOV are outside the project folder. If publishing originals as requested, include them as assets with a reproducible path and verify their sizes. A release attachment or Git LFS may be appropriate for larger source bundles. Verify current GitHub limits before deciding. The archived 1 GiB ZIP should not land in ordinary Git history.
4. Initialize version control deliberately if the target is new. Run typecheck, build, and the browser checks against the exact published files. Review the first staged diff and manifest before committing, push, then confirm the remote SHA and availability of the media. Preserve user work and avoid force pushes.
5. For cleanup, first inventory project-related video files and verify that the chosen ribbon exports, robot source, the robot clip, and any required masters are preserved. Exclude files outside this project unless clearly identified as rejected project videos. Distinguish old Ribbon exports from rejected Talons, Vault, and emblem clips. Use the Mac Trash for recoverable cleanup where practical, then verify the site still works. ZIPs may contain copies of discarded clips, so file-list or archive cleanup is a separate decision.

The next product decisions after the repository work are the real FAQ copy and policy destinations, confirmed plan allowances and API terms, and the separate chat UI/backend. The latest design pass is already implemented. Continue from the local code rather than rebuilding the ribbon, robot, or pricing layout from the older concept documents.
