# Europeana Document Browser component

Vue 3 component for browsing and displaying file directories as an accordion.

## Usage

### As a Vue 3 Component

```vue
<script setup>
import { DocumentBrowserComponent } from "@europeana/document-browser";
</script>

<template>
  <DocumentBrowserComponent
    url="https://files.example.org/"
    :bootstrap-collapse="$bs?.Collapse"
    :t="$i18n.t"
    :te="$i18n.te"
    :d="$i18n.d"
  />
</template>
```

### As a Standalone Wrapper (Non-Vue Contexts)

For non-Vue contexts, supply data directly and use the `onSelect` callback to observe selection changes.

```js
import { DocumentBrowserWrapper } from "@europeana/document-browser";

const browser = new DocumentBrowserWrapper("#container", {
  data: [
    {
      name: "reports",
      type: "directory",
      mtime: "Mon, 01 Jan 2024 00:00:00 GMT",
    },
  ],
  select: true,
  onSelect(value) {
    console.log("Selected:", value);
  },
});

// Update options imperatively
browser.set("data", newData);
```

## Props

| Prop                | Type       | Default      | Description                                                                                          |
| ------------------- | ---------- | ------------ | ---------------------------------------------------------------------------------------------------- |
| `url`               | `String`   | `null`       | Base URL to fetch directory listing from                                                             |
| `select`            | `Boolean`  | `false`      | Enable radio selection mode                                                                          |
| `data`              | `Array`    | `null`       | Pre-fetched directory data (bypasses internal fetch)                                                 |
| `bootstrapCollapse` | `Function` | `null`       | Bootstrap Collapse class. Falls back to `window.bootstrap?.Collapse`                                 |
| `t`                 | `Function` | `null`       | Translation function (i18n t)                                                                        |
| `te`                | `Function` | `() => true` | Test translation key existence (i18n te)                                                             |
| `d`                 | `Function` | `null`       | Date formatting function (i18n d)                                                                    |
| `onSelect`          | `Function` | `null`       | Callback invoked when the selected item changes (for non-Vue contexts where v-model isn't available) |

## Styling

The component requires Bootstrap 5 CSS and Europeana icon fonts. Include these in your project:

```scss
@import "bootstrap/scss/bootstrap";
@import "@europeana/style/scss/icon-font";
```

Or import the bundled CSS:

```js
import "@europeana/document-browser/css";
```

## License

Licensed under the [EUPL v1.2](../../../LICENSE.md).
