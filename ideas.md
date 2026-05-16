# Trump Q1 2026 OGE Transaction Dashboard — Design Brainstorm

<response>
<text>

## Idea 1 — "Federal Dossier" (Bureaucratic Brutalism)

**Design Movement:** Neo-Brutalism meets government document aesthetics — raw, institutional, and deliberately unpolished, evoking the feel of declassified government filings.

**Core Principles:**
1. Raw typography and exposed structure — monospaced headers, visible grid lines, stamp-like labels
2. High-density information display — maximize data per viewport, no decorative whitespace
3. Institutional color palette — manila, carbon-copy blue, rubber-stamp red, typewriter black
4. Document-first hierarchy — the data IS the design; ornamentation is suspect

**Color Philosophy:** Manila/cream base (#F5F0E1), carbon-copy blue (#2B4C7E), rubber-stamp red (#C23B22), typewriter black (#1A1A1A), filing-tab green (#4A7C59). Evokes the feeling of reading an actual government filing under fluorescent light.

**Layout Paradigm:** Full-width tabular layout with a fixed left sidebar acting as a "filing cabinet drawer" for filters. The main content area is a dense, scrollable ledger. No cards — raw tables with alternating row tints.

**Signature Elements:**
1. "CLASSIFIED" / "UNCLASSIFIED" stamp watermarks on section headers
2. Perforated-edge dividers between sections (CSS dashed borders with dot patterns)
3. Typewriter-style counters that tick up as data loads

**Interaction Philosophy:** Clicks feel like stamping a document — brief scale-down with a thud. Sorting columns triggers a paper-shuffle animation. Filters slide in like filing cabinet drawers.

**Animation:** Minimal and mechanical. Column sorts use a 200ms ease-out shuffle. Filter panels slide with a 250ms cubic-bezier(0.4, 0, 0.2, 1). Hover states use underline reveals, not color changes.

**Typography System:** "IBM Plex Mono" for headers and data cells, "IBM Plex Sans" for body text. All-caps for section labels. Tabular-nums for all financial figures.

</text>
<probability>0.06</probability>
</response>

<response>
<text>

## Idea 2 — "Terminal Black" (Financial Terminal Aesthetic)

**Design Movement:** Bloomberg Terminal / Reuters Eikon inspired — dark-mode-first, data-dense, with the authority of institutional finance software.

**Core Principles:**
1. Dark canvas with luminous data — black/near-black backgrounds with bright accent data
2. Information density without clutter — tight spacing, small type, but clear hierarchy
3. Real-time feel — blinking cursors, live-updating counters, streaming-data aesthetics
4. Professional credibility — no playfulness, pure analytical authority

**Color Philosophy:** Jet black base (#0A0A0F), with electric blue (#00D4FF) for primary data, amber (#FFB800) for warnings/sells, emerald (#00E676) for buys, and cool gray (#8892A0) for secondary text. The palette says "this is serious money."

**Layout Paradigm:** Three-column asymmetric grid. Left: narrow command bar with search and quick filters. Center: dominant data table with infinite scroll. Right: contextual detail panel that slides in when a row is selected. Top: horizontal ticker-tape summary bar.

**Signature Elements:**
1. Ticker-tape header showing live summary stats scrolling horizontally
2. Sparkline micro-charts inline with company names showing their transaction frequency
3. Heat-map cell backgrounds on the valuation column (cool blue → hot amber)

**Interaction Philosophy:** Keyboard-first navigation. Arrow keys move between rows. Type to search instantly. Hover reveals a subtle glow outline. Clicks are instant — no transition delay on data actions.

**Animation:** Extremely restrained. Data appears with a 150ms fade-in. Column sort triggers a 180ms reorder with items sliding into position. The ticker tape scrolls at a constant 40px/s. Reduced-motion users see no animation at all.

**Typography System:** "JetBrains Mono" for all numerical data and the ticker. "Inter" at 13px for labels and filters. Strict tabular-nums everywhere. No font larger than 24px except the page title.

</text>
<probability>0.08</probability>
</response>

<response>
<text>

## Idea 3 — "Civic Ledger" (Modern Civic Data Journalism)

**Design Movement:** Data journalism meets civic design — inspired by ProPublica, The Markup, and NYT interactive investigations. Clean, authoritative, story-driven.

**Core Principles:**
1. Story-first data presentation — summary insights precede raw tables
2. Layered disclosure — progressive detail from headline stats → sector charts → full table
3. Neutral authority — no partisan color coding; trust through transparency and sourcing
4. Accessible density — generous spacing at the summary level, dense at the exploration level

**Color Philosophy:** Warm white base (#FAFAF8), deep navy for text (#1B2A4A), muted teal (#2A7F8E) for primary accents, warm coral (#E8634A) for sell/alert highlights, sage green (#5B8C5A) for buy indicators, and light stone (#E8E4DD) for card backgrounds. The palette is journalistic — serious but not cold.

**Layout Paradigm:** Vertical scroll narrative. Top: hero summary with 4 large KPI cards. Below: horizontal sector bar chart. Then: interactive table with sticky header and inline expansion. Footer: methodology notes and source attribution. Sidebar is a collapsible filter drawer, not always visible.

**Signature Elements:**
1. "Source citation" footer on every chart linking to the exact PDF page
2. Annotation callouts on the sector chart highlighting notable concentrations
3. A "Methodology" expandable section explaining OCR extraction and classification confidence

**Interaction Philosophy:** Scroll-driven discovery. Charts animate in as they enter the viewport. Table rows expand on click to show full OCR text and source page. Filters use a slide-out drawer to keep the main content unobstructed.

**Animation:** Purposeful entrance animations. KPI numbers count up over 600ms with an ease-out. Chart bars grow from zero over 400ms with staggered 50ms delays. Table rows fade in with a 200ms stagger on initial load. All gated behind prefers-reduced-motion.

**Typography System:** "Source Serif 4" for the page title and section headers (editorial authority). "Inter" for body text and data labels. "Tabular Lining" variant for all dollar figures. Clear size hierarchy: 36px title → 24px section → 16px body → 13px table cells.

</text>
<probability>0.07</probability>
</response>
