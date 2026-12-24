# Europeana Feedback Widget

Widget for sending feedback from, and about, [Europeana](https://www.europeana.eu/)
websites.

## Usage

### Vue 3 component

Install the package:

```shell
pnpm install --save @europeana/feedback-widget
```

Import the named export `FeedbackWidget` and its CSS into your component:

```vue
<script setup>
import { FeedbackWidget } from "@europeana/feedback-widget";
import "@europeana/feedback-widget/css";
</script>
```

Render with configuration props:

```vue
<template>
  <FeedbackWidget
    api-url="https://your-feedback-api.example.com/submit"
    fallback-locale="en"
    faq-url="https://www.europeana.eu/faq"
    locale="de"
  />
</template>
```

#### Configuration props

| Prop             | Type             | Default                | Description                                          |
| ---------------- | ---------------- | ---------------------- | ---------------------------------------------------- |
| `apiUrl`         | `string`         | `https://europeana.eu` | Endpoint to POST feedback payloads to.               |
| `fallbackLocale` | `string`         | `en`                   | Fallback locale for translations.                    |
| `faqUrl`         | `string \| null` | `null`                 | URL of the FAQ page (set to `null` or `""` to hide). |
| `locale`         | `string`         | `en`                   | Locale for widget text.                              |

### Standalone (non-Vue)

To embed the widget in any HTML page without a build step, add the stylesheet,
a Vue 3 script (the library externalises Vue), and a target element with id
`europeana-feedback-widget`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/@europeana/feedback-widget@0.5.5/dist/europeana-feedback-widget.css"
    />
  </head>
  <body>
    <div id="europeana-feedback-widget"></div>
    <script
      src="https://cdn.jsdelivr.net/npm/vue@3/dist/vue.global.prod.js"
      integrity="sha384-{{ replace with actual hash from dist }}"
      crossorigin="anonymous"
    ></script>
    <script
      type="module"
      src="https://cdn.jsdelivr.net/npm/@europeana/feedback-widget@0.5.5/dist/europeana-feedback-widget.iife.js"
      integrity="sha384-{{ replace with actual hash from dist }}"
      crossorigin="anonymous"
    ></script>
  </body>
</html>
```

### TypeScript types

The package ships a `FeedbackWidgetConfig` type:

```ts
import type { FeedbackWidgetConfig } from "@europeana/feedback-widget";
```

## Development

- Install: `pnpm install`
- Run dev server: `pnpm --filter @europeana/feedback-widget dev`
- Test: `pnpm --filter @europeana/feedback-widget test`
- Build library: `pnpm --filter @europeana/feedback-widget build`
- Version: `pnpm --filter @europeana/feedback-widget version patch`

## License

Licensed under the [EUPL v1.2](../../LICENSE.md).
