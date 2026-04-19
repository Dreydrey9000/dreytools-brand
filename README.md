# dreytools-brand

Brand tokens + motion injector for One-Person Software.

**Live:** https://brand.dreytools.com
**CF project:** `dreytools-brand`

## What it ships

- **index.html** — brand style guide (colors, typography, manifesto, tools index)
- **brand.css** — CSS custom properties (all `--ops-*` tokens)
- **ops.js** — 3KB motion injector (aurora background + canvas particles + cursor glow)

## Drop into any app

```html
<!-- Brand tokens -->
<link rel="stylesheet" href="https://brand.dreytools.com/brand.css">

<!-- Motion background (zero-config) -->
<script src="https://brand.dreytools.com/ops.js"></script>
```

That's it. No framework, no build step, no npm install. Edit `brand.css` once and every app picks it up on next page load.

## Deploy

```bash
wrangler pages deploy . --project-name dreytools-brand --branch main
```
