# Upgrading to 3.0 from 2.x

Version 3.0 requires Tailwind CSS v4, re-syncs every shadcn-vue component with upstream, moves the chart components to shadcn-vue's current chart, and adds `SeriesChart` on top of it.

## Tailwind CSS v4 required

shadcn-vue's registry is written for Tailwind v4, so Gooey now is too: upstream components drop in as written instead of being patched for v3. The v3 preset (`@codinglabsau/gooey/presets/v3`) and the deprecated `preset` export are removed, as is the `tailwindcss-animate` peer.

Move your app to Tailwind v4 first: run `npx @tailwindcss/upgrade`, then follow the [theme setup](theme). Tailwind v4 needs Safari 16.4+, Chrome 111+ and Firefox 128+. Apps that have to stay on Tailwind v3 should stay on Gooey 2.x.

## Components re-synced with shadcn-vue

Every shadcn-vue sourced component (59 of them) was overwritten from the current registry, so they pick up upstream's `data-slot` attributes, Tailwind v4 utilities, focus rings and dark-mode styles. What you may notice:

- **Badge** is a pill with no shadow, and its hover styles only apply when it renders as a link (`as="a"`). The `success` and `warning` variants are kept.
- **Button** `size="xs"` is now 24px tall (was 28px), and there's a new `icon-xs` size.
- **Textarea** grows with its content (`field-sizing-content`) and uses 16px text on small screens, so iOS no longer zooms in on focus.
- **Calendar** takes a `layout` prop (`month-and-year`, `month-only`, `year-only`) for month and year dropdowns, built on the new `NativeSelect`.
- **New exports:** `NativeSelect` (with `NativeSelectOption` and `NativeSelectOptGroup`), `CardAction`, `ComboboxItemIndicator`, `ComboboxViewport`, `PopoverAnchor`, `DialogOverlay` and `ResizablePanel`.

Gooey's own changes to these components are kept: `Accord`, `Tip`, Avatar's `size` and `shape`, Badge's `success` and `warning`, AlertDialogAction's `variant`, Input's 1px focus ring, and the sidebar's cookie handling in sandboxed iframes.

## Chart components replaced

`ChartCrosshair`, `ChartLegend`, `ChartSingleTooltip`, `ChartTooltip`, `defaultColors` and the `BaseChartProps` types came from shadcn-vue's earlier chart and have been replaced by its current one. You compose [Unovis](https://unovis.dev) components inside a `ChartContainer`, which themes them from a `ChartConfig`:

- `ChartCrosshair` and `ChartTooltip` are now Unovis' `VisCrosshair` and `VisTooltip`; render a tooltip with `componentToString(config, ChartTooltipContent)` as the crosshair's `template`.
- `ChartLegend` is replaced by `ChartLegendContent`.
- `defaultColors` is gone: give each series a `color` in the `ChartConfig` and use `var(--color-<key>)`.

**Before (v2.x):**
```vue
<VisXYContainer :data="data">
  <VisLine :x="x" :y="y" :color="defaultColors(1)[0]" />
  <ChartCrosshair index="month" :items="legend" :colors="colors" />
</VisXYContainer>
<ChartLegend :items="legend" />
```

**After (v3.0):**
```vue
<ChartContainer :config="config" class="aspect-auto h-64" cursor>
  <VisXYContainer :data="data">
    <VisLine :x="x" :y="y" color="var(--color-desktop)" />
    <ChartTooltip />
    <ChartCrosshair :template="componentToString(config, ChartTooltipContent)" />
  </VisXYContainer>
  <ChartLegendContent />
</ChartContainer>
```

For a series whose last value is still filling (today's sales, this month's sign-ups), `SeriesChart` draws the value so far and its estimate for you; see [Series Chart](/components/series-chart).

## Icons: `lucide-vue-next` to `@lucide/vue`

Lucide's Vue package is now `@lucide/vue` (`lucide-vue-next` is deprecated), and shadcn-vue's registry imports from it, so Gooey does too. Icon names are unchanged except that Lucide 1.x dropped brand icons (`Github`, `Twitter`, `Facebook`…).

Gooey no longer depends on `lucide-vue-next`. If your app imports icons from it, install it yourself or, better, move to `@lucide/vue`:

```diff
- import { Check } from 'lucide-vue-next'
+ import { Check } from '@lucide/vue'
```

## Dependencies updated

| Package | 2.x | 3.0 |
| --- | --- | --- |
| `@lucide/vue` (was `lucide-vue-next`) | 0.562 | 1.76 |
| `@vueuse/core` | 14 | 15 |
| `@tanstack/vue-table` | 8 | 9 |
| `reka-ui` | 2.7 | 2.11 |
| `@unovis/vue`, `@unovis/ts` | 1.6 | 1.8 |
| `vue-input-otp` | 0.3 | 0.4 |
| `tailwind-merge` | 3.4 | 3.7 |

If your app uses `valueUpdater` with its own `@tanstack/vue-table`, move that to 9 as well.

# Upgrading to 2.0 from 1.x

Version 2.0 modernises Gooey with reka-ui migration, Tailwind CSS v4 support, and 23 new components. This guide covers all the breaking changes you'll need to address.

## radix-vue to reka-ui

All components have been migrated from `radix-vue` to `reka-ui`, which is the new upstream dependency for shadcn-vue. This change aligns Gooey with the official shadcn-vue project direction.

No code changes are required in your application — the migration is internal to Gooey.

## Toast component removed

The Toast component has been **removed** in favour of Sonner, following the official shadcn-vue deprecation.

**Before (v1.x):**
```vue
<script setup>
import { Toaster, useToast } from '@codinglabsau/gooey'
const { toast } = useToast()
toast({ title: 'Hello' })
</script>
```

**After (v2.0):**
```vue
<script setup>
import { Toaster } from '@codinglabsau/gooey'
import { toast } from 'vue-sonner'
toast('Hello')
</script>
```

## CSS import required

Apps using Sonner or Flasher must now import the bundled CSS:

```css
@import "@codinglabsau/gooey/style.css";
```

## Dependencies removed

The following are no longer dependencies of Gooey:
- `@inertiajs/vue3` — install separately if needed
- `@radix-icons/vue` — replaced with lucide-vue-next equivalents

## Tailwind CSS v4 support

Gooey now supports both Tailwind CSS v3 and v4 with versioned presets.

**For Tailwind v3:**
```js
// tailwind.config.js
const gooey = require('@codinglabsau/gooey/presets/v3')
module.exports = gooey.preset
```

**For Tailwind v4:**
```css
/* app.css */
@import "tailwindcss";
@import "@codinglabsau/gooey/presets/v4/preset.css";
```

See the [Theme](/theme) page for full configuration details.

## New components

23 new components have been added:

**Form Components:**
- Calendar, Range Calendar
- Radio Group
- Toggle, Toggle Group
- Number Field
- Pin Input
- Tags Input
- Field, Form (vee-validate integration)
- Input Group

**UI Components:**
- Aspect Ratio
- Button Group
- Hover Card
- Kbd (keyboard shortcuts)
- Menubar
- Scroll Area
- Sonner (toast notifications)
- Spinner

**Layout Components:**
- Resizable panels
- Stepper (multi-step processes)
- Chart (unovis integration)
- Collapsible Two Column Layout

## Breaking changes summary

| v1 | v2 |
|---|---|
| `radix-vue` | `reka-ui` |
| `Toast` / `useToast()` | `Sonner` / `toast()` from vue-sonner |
| No CSS import needed | `@import "@codinglabsau/gooey/style.css"` |
| `@inertiajs/vue3` bundled | Install separately |
| `@radix-icons/vue` | `lucide-vue-next` |
| Tailwind v3 only | Tailwind v3 + v4 support |
