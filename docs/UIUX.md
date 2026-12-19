# Public website UI and UX

Scope: [oralstack.com](https://oralstack.com/) and this static marketing repository. This is not the clinic app, an app release checklist, or proof that a clinic has a feature enabled. Use [the release boundary](EXTENDING.md#production-and-local-design-samples) and [the smoke-test guide](../tests/README.md) alongside this page.

## Design reference

[How we built Intelligent UI in ChatGPT](https://openai.com/index/how-we-built-intelligent-ui/) is the design reference, not a visual template. Its useful idea for this site: match the interface to the visitor's question, show the main answer and controls first, and preserve their place while richer detail becomes available. A static website should start from working HTML, not simulate loading that is not needed.

- Start from one visitor decision, such as choosing a setup path, checking a workflow boundary, or reviewing one pilot result. Give it one clear next action.
- Default to white raised surfaces, fine semantic borders, existing radius and spacing tokens, readable type, quiet dividers, and one restrained teal accent. Give a card its own border only when it groups a decision or item. Do not invent a local palette or a new card for every paragraph.
- Put essential facts, caveats and links in the first usable rendering. Use native anchors and disclosures before adding a client control. Reserve space for deferred media; do not move the chosen item, erase an input, or change a destination when enhancement arrives.
- Screenshots and product illustrations must answer a real question. Label synthetic data and preserve the distinction between a connected pilot, an illustration, a configured product capability, and current availability. Keep a fully readable alternative to a magnified image.
- In the compact workflow picker, keep focus on the step just used when the visitor reaches the first or last workflow. Unavailable steps are skipped when tabbing.
- Prefer a visible focus indicator, 44 CSS px targets for primary and adjacent controls, and concise labels that match what users see. Check keyboard, reduced motion, 200% text, and meaningful navigation without scripts where the underlying information is static. The native skip link should land below the sticky masthead and keep the first heading and intro in view, without changing other fragments. In desktop Product navigation, opening the disclosure should put its first link next in Tab order; closing should remove its links from that order. An open mobile drawer should release focus and scrolling when the desktop masthead becomes visible, without reopening when the viewport narrows again.

## Clinic day homepage and masthead

Use [Linear](https://linear.app/) for focused product framing and [Stripe Singapore](https://stripe.com/en-sg) for placing qualified evidence near the offer. Do not copy their branding, assets, or marketing claims. Begin with the guided standalone pilot and one filled walkthrough action. The same destination in the masthead is a text link. Show a readable check-in detail with synthetic clinic data and retain the original full image. Follow it with the three linked handoffs, the dated DFI connected-pilot scope, and the clinic starting paths. No tinted highlight panels or nested card frames. Use the shared Inter guide and global type scale.

## Audit inventory, 19 Dec 2026

Review notes below are scoped to the current public source and listed paths. The site has not completed an Astra audit. Do not turn a proposed improvement into a reported defect or a shipment claim without evidence.

| Visitor question / surface | Preserve | First check or next action |
| --- | --- | --- |
| What does the site offer? `/` | Synthetic screen, original full-image link, schedule/chart/checkout paths, evidence caveat | Review scan order and image legibility at phone/tablet/desktop. Test workflow destinations with scripts on and off. |
| Can I check the workflow that matters? `/workflows/` | Canonical/legacy fragments, availability labels, record boundaries, focused walkthrough link | Confirmed on live baseline: checkout deep link at 390/820 showed only its collapsed heading with scripts off; desktop did not land on checkout. First draft adds a native index plus compact, bounded static details. Test each exact hash and the unchanged enhanced path. Test scripts disabled separately from stalled or delayed scripts. Keep the native workflow links and summaries available until the controls are ready, do not remove a native link while it has focus, and keep the static layout if someone has scrolled into a summary while the controls were loading. |
| Which setup is right? `/switching/`, `/integrations/` | Four reviewed setup paths, optional-connection and record-ownership limits | Check the path chooser, focus after direct links, and the difference between primary system and optional connection. |
| What is the evidence? `/customers/`, `/customers/dfi-synergy/` | Connected-pilot qualifier, existing figures and measurement windows | Check entry and deep links without scripts, measured methodology visibility, and scope staying adjacent to claims. |
| What happens if I request a walkthrough? `/book-a-demo/`, `/contact/` | Current contact workflow, data limits, intent/focus/source and privacy language | Synthetic only: test retained input, validation/failure recovery, and calendar or contact form availability separately. Review whether the sidebar can answer the same questions in one scan. No real submission. |
| What can I verify before asking? `/security/`, `/status/`, `/tools/`, clinic-fit pages | Explicit boundary labels; no certification, uptime or deployment inference | Spot-check large text, proof links, and whether illustrations compete with the primary answer. Unchecked routes remain in audit scope. |
| What does it cost and what are the terms? `/pricing/`, `/faq/` | Exact visible wording, terms, amounts, metadata and destinations | Regression-only in this programme unless Ian explicitly approves new wording. |

When Status evidence or an Integrations rollout badge would squeeze the adjacent copy, let the card stack at the existing type size. Check the text width itself at 200%, since a page can report no horizontal overflow while breaking every word into letters.

## Release evidence for a UI change

Record the route, baseline and exact candidate SHA; label each result as source, local browser, preview, or verified canonical release. Inspect 390/820/1440 screenshots and the state that motivated the change. Include before/after destination and accessibility checks, metadata/analytics parity, existing wording constraints, and matched cold/warm mobile measurements for load-affecting changes. Separate local synthetic behavior from live data, lead delivery, and clinic app behavior. Do not manually deploy alongside the Git-connected website path. An unreviewed design note or a model suggestion is not release proof.

## Global design settings

`app/layout.tsx` imports `app/globals.css` once for the public website and preloads its reading and display fonts. The shared `SiteGuideTypography` component preloads Inter only where the guide role needs it. For a site-wide type-size change edit `--site-type-scale`; `--site-heading-scale` and `--site-body-scale` tune the two parts independently. Color, card border, radius and background come from the same file. Use `site-card` for the plain raised card, with layout and padding kept at the call site. The current display, reading and Inter guide roles are centrally selected and retain their previous appearance; `--site-font-override` can set one face for the three roles centrally. The monospace used inside illustrative interfaces is a separate role.

| Surface | Previous bypass | Shared source now |
| --- | --- | --- |
| Home and Workflows | Separate Inter loaders, separate fluid headline sizes, sometimes fixed text sizes in workflow details | Shared Inter guide loader, `site-guide`, global fluid title tokens, scaled body and compact sizes |
| Switching | Separate Inter loader on the title and a route heading override | Shared Inter guide loader and title role, common heading and body scale |
| Customers and Walkthrough, plus About, Contact, Accessibility, Changelog, FAQ, Integrations, Privacy, Security, Status, Terms and the two clinic-fit pages | Shared PageHeader but a mix of standard and locally fixed type sizes; several white cards repeated their surface styles | Global utility sizes, shared light card surface where the appearance is identical, existing PageHeader variants |
| DFI Synergy case study, Pricing and Tools guide | Custom header or local card/detail layouts with a mix of standard and fixed sizes | Global font and size scales without changing their copy, grids, headings' visual roles or rollout language |
| 404 | Standard size utilities (previously split from the fluid route scale) | The same global type scale |

In the browser, `tests/site-typography.spec.ts` changes only the global scale and checks that the main heading and a visible paragraph grow on every published route. Restore the factor to `1` for design-preserving changes. Compare default-state screenshots at 390/820/1440 before changing the balance between roles. Do not use page-level `next/font` loaders or literal font sizes on public pages; add a shared role or size if none fits. Non-published concept surfaces and the generated social preview image have separate presentation needs and are not part of this audit.
