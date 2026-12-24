<script setup>
import { DocumentBrowserComponent } from "@europeana/document-browser";
import "@europeana/document-browser/css";

const { $bs } = useNuxtApp();
const { d, t, te } = useI18n();
</script>

<template>
  <DocumentBrowserComponent
    v-bind="$attrs"
    :bootstrap-collapse="$bs?.Collapse ?? null"
    :t="t"
    :te="te"
    :d="d"
  />
</template>
