# Custom UI outside Rudiment

The app uses Rudiment UI components wherever they fit (`RudiAppShell`, `RudiTopBar`,
`RudiNavItem`, `RudiKanbanBoard`/`RudiKanbanCard`, `RudiDialog`, `RudiMenu*`, `RudiInput`,
`RudiTextarea`, `RudiSelect`, `RudiCheckbox`, `RudiSwitch`, `RudiButton`, `RudiIconButton`,
`RudiEmptyState`, `RudiForm`, `RudiAlert`, `RudiLink`, `rudiToast`). The design is applied by
overriding Rudiment's `--rudi-*` tokens in `src/styles/theme.css`, not by restyling components.

This file lists everything built with plain HTML, CSS or Tailwind instead, and why. CSS for
these items lives in `src/styles/layout.css`, numbered the same way.

Rudiment version: `rudiment-ui@0.13.0`.

## 1. Hideable sidebar and design breakpoints

**What:** A "Hide Sidebar" control, a floating "show sidebar" tab, and a sidebar that stays
inline from 768px up and disappears below 768px.

**Why:** `RudiAppShell` always shows the sidebar on wide screens. Below 900px it turns the
sidebar into a drawer, and that breakpoint is hard-coded in its CSS. The design needs three
things it can't do:
- hide the sidebar on tablet and desktop
- keep the sidebar inline at 768–900px
- use a board-switcher dialog on mobile instead of a drawer

**How:**
- `RudiAppShell` is still the layout. CSS overrides its drawer styles from 768px up and hides
  the sidebar below 768px.
- `data-sidebar="hidden"` on the shell hides the sidebar.
- The preference is stored in `localStorage` (`kb-sidebar`).

## 2. Column header dots and "(n)" count

**What:** Coloured dots before each column title, an uppercase tracked title, and a count shown
as "(4)".

**Why:** `RudiKanbanBoard` renders column headers itself and has no prop for a custom header.

**How:** CSS on Rudiment's own classes:
- `::before` draws the dot, with the colour cycling by column index.
- `::before` and `::after` add the brackets around `.rudi-kanban__column-count`.

## 3. "+ New Column" ghost column

**What:** The tall dashed-style target after the last column. It opens Edit Board.

**Why:** `RudiKanbanBoard` has no trailing slot.

**How:** A sibling `<button>` inside a wrapper that owns the horizontal scroll, so the ghost
column scrolls with the board.

## 4. Clicking a card opens the task

**What:** The whole card body is a button that opens the task dialog.

**Why:**
- `RudiKanbanCard` has no `onPress`.
- Its drag listeners sit only on the 6-dot grip, so the card body can't start a drag anyway.

**How:**
- A full-size `<button>` is placed inside the card's children.
- The grip stays as the drag handle; it is focusable, and keyboard dragging uses Space plus the
  arrow keys.
- This differs slightly from the design: the grip is visible on every card.

**Related (hydration):** dnd-kit generates `aria-describedby` ids from a global counter, so its
server and client markup never match. `Board.tsx` renders an identical static copy, using
Rudiment's kanban classes, during SSR and hydration, then mounts `RudiKanbanBoard` right after.

## 5. Visually hidden labels on subtask and column rows

**What:** Subtask and column inputs with no visible label, plus a remove (×) button.

**Why:** `RudiInput` requires `label` and always shows it. The design shows one heading for the
whole list.

**How:**
- Each input keeps a real label ("Subtask 1", "Column 2"), so screen readers still announce
  it. The `kb-sr-label` class hides the label visually.
- The rows sit in a `<fieldset>` whose `<legend>` acts as the visible heading.
- The remove control is a `RudiIconButton`.

## 6. Mobile board switcher

**What:** Below 768px the header shows the board name with a chevron. It opens a panel with the
board list, the theme toggle and Log Out.

**Why:** The design uses a dropdown-style panel rather than a drawer, and `RudiAppShell`'s
drawer can't be restyled into it (see #1).

**How:**
- A custom trigger button opens a `RudiDialog`, which brings its own focus trap, Escape
  handling and dismiss-on-outside-click.
- CSS pins the dialog under the header.
- The panel reuses the same `BoardNav` (built from `RudiNavItem`) as the sidebar.

## 7. Logo, theme-toggle layout, sidebar text links

**What:**
- The "kanban" wordmark: an SVG with three bars, plus text.
- The sun / switch / moon row.
- The "Hide Sidebar" and "Log Out" links.

**Why:**
- `RudiBrand` expects an image or logo asset, and the design's mark is three simple bars.
- The toggle row is a layout around `RudiSwitch`.
- The sidebar links need the nav-item pill shape without being navigation items.

**How:** Small components (`Logo.tsx`, `ThemeToggle.tsx`) and CSS. The switch itself is
`RudiSwitch`.

## Other deliberate deviations

- **Dialog close button.** `RudiDialog` always renders a close (×) button when it is
  dismissable. It is kept for accessibility, and the task ⋮ menu sits beside it.
- **Field errors.** Rudiment renders field errors ("Can't be empty") below the field, not inside
  it on the right as in the design.
- **Log Out.** The design has no auth, so "Log Out" was added under "Hide Sidebar" and in the
  mobile switcher.
- **Theme.** Dark mode uses Rudiment's `data-theme="dark"`. A pre-paint inline script in
  `layout.tsx` applies the saved choice (or the OS preference) before first paint, which avoids
  a flash.
