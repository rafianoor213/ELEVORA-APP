# ELEVORA AI — UI Snapshot Manifest

**Captured:** 2026-12-14  
**Total UI Files Saved:** 15 (excluding this `MANIFEST.md`)  
**Note:** No `tailwind.config.*` or `postcss.config.*` files exist in the project root; styling uses `src/index.css` plus component CSS files and `vite.config.ts`.

## Copied Files, Sizes, and SHA-256 Hashes

| Relative Path | Size (bytes) | SHA-256 |
| --- | ---: | --- |
| `index.html` | 668 | `e21ddc520abe92cfaece104aea0abd5cc4f4510cd389592a678633e7a21aa830` |
| `vite.config.ts` | 454 | `34a068c24ac1a007c0d180df4fc1bb5ffbace57ec69980d6f1dff0fb2346a138` |
| `public/assets/aistudio/image_151d2bd8.png` | 568280 | `151d2bd83c412d0e866774417c839e85f0379848b63d6a95ef17569bb3064731` |
| `public/assets/aistudio/image_482f1c2e.png` | 823122 | `482f1c2e17432d194615f6bf2497c2c80ce97a9e6e5e844603daf82ed781ba14` |
| `src/App.tsx` | 58052 | `7c5c2bd8c25a9707d4eb5193793004ecea419839524e3908175685dbf892beb3` |
| `src/CareerPathwayHub.css` | 8437 | `7cb71e1ff4dd3ca1d021236aa900c11b383dfd8755cb1cba168588604e037b01` |
| `src/CareerPathwayHub.tsx` | 45798 | `cc0bc1d585f5bf1c9ecfb1a2161f2720211a46e888fdeb148e44dd4fc71ca22d` |
| `src/CareerSectors.css` | 5429 | `e0ba5c7e7ab6715c0875161e54e1c5f3bf90d62f0ee2d1c5ae36f14cf6626d8c` |
| `src/CareerSectors.tsx` | 11173 | `7813df9aac9d0031d729e9706e470a22412c012ef1a17442304cdaa148432d72` |
| `src/CareerToolkit.tsx` | 24869 | `ee1284f01b7a921878923fbb019c1d4c593c0950d5ebe2cb540c72cbb6c31440` |
| `src/FloatingCareerChat.css` | 5149 | `368f1dd8a48e8724d846d1625db86e0ffff916258fdafc3e4c746aabdc16a74b` |
| `src/FloatingCareerChat.tsx` | 4688 | `cdc9df5cd9c81b21dc832498da18090f53c1a7eaa6173f7fe16d11f41ed6bbac` |
| `src/careerPathways.ts` | 29001 | `bb36c5be6a6faf2a5b41b1888f22c8532c97b2bb5093b9240cefbcb47dd2c376` |
| `src/index.css` | 60110 | `254e908f5c64ee7c85822fa2e47a161ae9c52aca4141a45bad49dee6c7be382b` |
| `src/main.tsx` | 230 | `4a61bfe25f4b731c1ad59ca594045042eeddbfe3602e1f2cf9e4027f4faaa4ec` |

## Current UI Verification Checklist

- **Sidebar Layout:** Fixed left sidebar (`--sidebar-width: 260px`) in deep navy (`#101A30`) with the `ELEVORA AI` brand mark, `WORKSPACE` and `YOUR JOURNEY` navigation groups, motivational help callout, and bottom learner mini-profile. Collapses off-canvas at `<= 760px` (`width: 270px`), with `.main-area` (`margin-left: var(--sidebar-width)`) and `.content-wrap` bottom scroll clearance (`96px` desktop/tablet, `88px` mobile).
- **Overview Cards:** Welcome hero banner (`You're closer than you think`), 4-card `.stats-grid` (`Career skill match`, `Learning progress`, `Projects submitted`, `Skills to strengthen`), 3-card `.journey-grid` (`01 · LEARN`, `02 · PROVE`, `03 · EARN`), and 2-column `.two-col` containing **Recommended next steps** (`01`–`03` priority rows) on the left and **Opportunity preview** on the right.
- **"Ask ELEVORA" Floating Button:** Global fixed button in `src/FloatingCareerChat.tsx` / `src/FloatingCareerChat.css` (`position: fixed; z-index: 120`), anchored at the bottom-left of the main content area: `left: calc(var(--sidebar-width, 260px) + 24px); bottom: 24px` on desktop (clearing the `260px` sidebar), and `left: 16px; bottom: 16px` at `<= 760px`. Features the purple-to-teal pill gradient, `<Bot>` icon, `Ask ELEVORA` label, `#53e0b0` green status dot, and `2px solid var(--accent-cyan)` `:focus-visible` ring.
- **AI Coach (`src/CareerToolkit.tsx`):** Answers render via `react-markdown` (`skipHtml`, links opening in a new tab with `rel="noopener noreferrer"`). Displays `SOURCES CITED` rows with explicit origin badges (`ELEVORA knowledge base` in soft violet and `Web` in neon cyan), abstention note when ungrounded, and `?debug=1` retrieval diagnostics.
- **Colors & Fonts (Midnight Aurora):**
  - Fonts: `--font-display: 'Manrope', sans-serif` and `--font-sans: 'DM Sans', sans-serif`.
  - Palette: `--bg-main: #0B1020`, `--bg-sidebar: #101A30`, `--bg-card: #18243B`, `--bg-elevated: #202D49`, `--bg-input: #0F172B`, `--accent-primary: #9178FF`, `--accent-secondary: #B39CFF`, `--accent-cyan: #42D6E8`, `--ink: #F4F5FF`, `--muted: #9BAAC5`, `--border: #283653`, `--success: #3DD6A3`.
