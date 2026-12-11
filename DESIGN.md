# DalmaFit design system: "Kansa thali"

DalmaFit is a gym-diet app for young Odia families, built around food that is already cooked at home:
dalma, bhata, chhena, macha, saga. The look comes from that kitchen, not from fitness-app templates:
a bell-metal (kansa) thali with katoris, turmeric, saga green and the indigo of Sambalpuri ikat.
The thali on the Today screen is the one bold element. Everything around it stays quiet.

## Color

Every color has one job. Values are `light / dark`.

| Token | Value | Role |
|---|---|---|
| `--bg` | `#F3F5FB / #10122A` | Page background (cool steel; indigo night in dark mode) |
| `--surface` | `#FFFFFF / #1A1D3D` | Cards, list rows, inputs |
| `--sunk` | `#E8EBF5 / #23274D` | Empty bars, empty katoris, segmented control track |
| `--ink` | `#191C3F / #F1F2FF` | Text and the wordmark (indigo, never pure black) |
| `--mut` | `#565B7E / #A9ADD3` | Secondary text, labels, notes |
| `--line` | `#DCE0EE / #30345F` | Borders and dividers |
| `--haldi` | `#FFC21A` | Primary action (buttons), today's progress arc, active tab. Text on it is always `--on-haldi` |
| `--on-haldi` | `#191C3F` | Text and icons on turmeric |
| `--haldi-soft` | `#FFF1C7 / #3A3424` | Selected rows, active tab pill, ticked meals |
| `--saga` | `#087A50 / #34D399` | Success only: target hit, meal ticked, best value |
| `--on-saga` | `#FFFFFF / #10122A` | Text on a filled `--saga` shape (full katori) |
| `--alta` | `#C42358 / #FF6B95` | The streak and Pro. Nothing else |
| `--water` | `#2F80ED / #60A5FA` | Water glasses only |
| `--kansa` | `#B98A2E / #D9A441` | Thali rim and katori edges |
| `--error` | `#C62828 / #FF8A80` | Errors only |

Rules: a missed day is never red. It is `--sunk`, with height showing how close it was.
Contrast: `--ink` and `--mut` pass 4.5:1 on `--bg` and `--surface` in both modes; `--on-haldi` on `--haldi` is 10:1. `--saga` and `--alta` pass 4.5:1 as text on `--bg` and `--surface`. Never put white text on `--haldi` (1.6:1).

## Typography

- Display: **Bricolage Grotesque** 800, width 85%, for the wordmark, headings and big numbers.
- Body: **Archivo** 400/600, 16px minimum.
- Odia: **Noto Sans Oriya** in every stack, so ଓଡ଼ିଆ text never falls back to a mismatched system font.
- Scale (px / line height): 56/1 big number · 28/1.1 wordmark · 22/1.15 h2 · 18/1.2 h3 · 16/1.5 body · 14/1.4 small · 12/1.3 tab labels.
- Sentence case everywhere. No all-caps labels, no letter-spaced eyebrows.

## Spacing and layout

- 4px base: 4, 8, 12, 16, 20, 24, 32.
- Content width 560px, 16px side padding, single column.
- Sections are separated by 24px of space, not by rules.
- Bottom tab bar, 64px tall plus the safe area. Every tap target is at least 44 × 44.

## Shape and depth

- Radius: 999px for pills, chips, avatar and buttons; 20px for cards; 14px for list rows and inputs.
- One shadow, on the primary button only: a 3px solid "press" edge in `#C79400` that shrinks on tap.
- Cards are flat with a 1px `--line` border. No glass, no gradients.

## Components

- **Primary button:** turmeric pill, indigo text, press edge. One per section at most.
- **Secondary button:** surface pill with a border. **Quiet button:** text only, indigo/`--mut`.
- **Checkbox (meals, bazaar):** 26px circle; ticked fills `--saga` with a white check.
- **Segmented control:** `--sunk` track, selected segment on `--surface`.
- **Chips:** pills with a border; selected chip turns `--haldi-soft` with a turmeric border.
- **Tab bar:** icon + label; the active tab gets a turmeric pill behind its icon.
- **Header:** wordmark left; streak chip and an avatar (initial, opens Settings) right; a plan pill under the wordmark.
- **Thali (Today hero):** an SVG plate with a kansa rim; the rim fills turmeric with today's protein (green when the target is hit); one katori per meal time fills with that meal's ticked protein; the big number sits in the middle. Under it, one "next best" item that can be ticked in one tap.

## Imagery and icons

- One line-icon set: 24px, 2px stroke, round caps (the tab icons).
- Emoji are used only as collectible stickers on Progress and in the streak chip, where they are the content.
- No stock photos in the app.

## Motion

- The thali rim and katoris animate to their new fill when a meal is ticked (0.5s). Nothing moves on its own.
- `prefers-reduced-motion` turns every transition off.
