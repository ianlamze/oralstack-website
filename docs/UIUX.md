# Public website UI and UX

Scope: [oralstack.com](https://oralstack.com/) and this static marketing repository. This is not the clinic app, an app release checklist, or proof that a clinic has a feature enabled. Use [the release boundary](EXTENDING.md#production-and-local-design-samples) and [the smoke-test guide](../tests/README.md) alongside this page.

## Design reference

[How we built Intelligent UI in ChatGPT](https://openai.com/index/how-we-built-intelligent-ui/) is the design reference, not a visual template. Its useful idea for this site: match the interface to the visitor's question, show the main answer and controls first, and preserve their place while richer detail becomes available. A static website should start from working HTML, not simulate loading that is not needed.

- Start from one visitor decision, such as choosing a setup path, checking a workflow boundary, or reviewing one pilot result. Give it one clear next action.
- Default to white raised surfaces, fine semantic borders, existing radius and spacing tokens, readable type, quiet dividers, and one restrained teal accent. Give a card its own border only when it groups a decision or item. Do not invent a local palette or a new card for every paragraph.
- Put essential facts, caveats and links in the first usable rendering. Use native anchors and disclosures before adding a client control. Reserve space for deferred media; do not move the chosen item, erase an input, or change a destination when enhancement arrives.
- Screenshots and product illustrations must answer a real question. Label synthetic data and preserve the distinction between a connected pilot, an illustration, a configured product capability, and current availability. Keep a fully readable alternative to a magnified image.
- Prefer a visible focus indicator, 44 CSS px targets for primary and adjacent controls, and concise labels that match what users see. Check keyboard, reduced motion, 200% text, and meaningful navigation without scripts where the underlying information is static.

## Audit inventory, 19 Dec 2026

Review notes below are scoped to the current public source and listed paths. The site has not completed an Astra audit. Do not turn a proposed improvement into a reported defect or a shipment claim without evidence.

| Visitor question / surface | Preserve | First check or next action |
| --- | --- | --- |
| What does the site offer? `/` | Synthetic screen, original full-image link, schedule/chart/checkout paths, evidence caveat | Review scan order and image legibility at phone/tablet/desktop. Test workflow destinations with scripts on and off. |
| Can I check the workflow that matters? `/workflows/` | Canonical/legacy fragments, availability labels, record boundaries, focused walkthrough link | Confirmed on live baseline: checkout deep link at 390/820 showed only its collapsed heading with scripts off; desktop did not land on checkout. First draft adds a native index plus compact, bounded static details. Test each exact hash and the unchanged enhanced path. Script-disabled support is not yet proof of recovery when scripts are permitted but hydration stalls. |
| Which setup is right? `/switching/`, `/integrations/` | Four reviewed setup paths, optional-connection and record-ownership limits | Check the path chooser, focus after direct links, and the difference between primary system and optional connection. |
| What is the evidence? `/customers/`, `/customers/dfi-synergy/` | Connected-pilot qualifier, existing figures and measurement windows | Check entry and deep links without scripts, measured methodology visibility, and scope staying adjacent to claims. |
| What happens if I request a walkthrough? `/book-a-demo/`, `/contact/` | Current contact workflow, data limits, intent/focus/source and privacy language | Synthetic only: test retained input, validation/failure recovery, and calendar or contact form availability separately. Review whether the sidebar can answer the same questions in one scan. No real submission. |
| What can I verify before asking? `/security/`, `/status/`, `/tools/`, clinic-fit pages | Explicit boundary labels; no certification, uptime or deployment inference | Spot-check large text, proof links, and whether illustrations compete with the primary answer. Unchecked routes remain in audit scope. |
| What does it cost and what are the terms? `/pricing/`, `/faq/` | Exact visible wording, terms, amounts, metadata and destinations | Regression-only in this programme unless Ian explicitly approves new wording. |

## Release evidence for a UI change

Record the route, baseline and exact candidate SHA; label each result as source, local browser, preview, or verified canonical release. Inspect 390/820/1440 screenshots and the state that motivated the change. Include before/after destination and accessibility checks, metadata/analytics parity, existing wording constraints, and matched cold/warm mobile measurements for load-affecting changes. Separate local synthetic behavior from live data, lead delivery, and clinic app behavior. Do not manually deploy alongside the Git-connected website path. An unreviewed design note or a model suggestion is not release proof.
