# Design System — AFNAN ALAM ANAN

## Color Tokens
The system is fundamentally monochrome editorial black & white, using brand purple sparingly for focus, interactive highlights, subtle 3D reflections, and primary CTAs.

| Token | Hex | Usage |
| --- | --- | --- |
| `--color-brand-black` | `#080808` | Dark background canvas |
| `--color-brand-white` | `#FFFFFF` | Light background & high-contrast ink |
| `--color-brand-purple` | `#801CFF` | Brand accent, glow, primary CTA, active state |
| `--color-brand-navy` | `#06152E` | Deep 3D ambient shadow & secondary accent |
| `--color-surface-dark` | `#151515` | Dark elevated surfaces |
| `--color-surface-light` | `#F4F4F5` | Light elevated surfaces |
| `--color-border-dark` | `#262626` | Hairline borders in dark theme |
| `--color-border-light` | `#E4E4E7` | Hairline borders in light theme |

## Typography
- **Display**: `Space Grotesk` — bold geometric headlines with fluid `clamp()` scale and tight tracking.
- **Body**: `Inter` — high-legibility UI and editorial copy.
- **Technical / Mono**: `JetBrains Mono` / `Geist Mono` — labels, metrics, code blocks, invoice numbers.

## Theme Switching
Managed via `next-themes` (`attribute="class"`, default `dark`) with synchronized CSS custom properties in `apps/web/src/styles/tokens.css`.
