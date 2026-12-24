<script setup lang="ts">
import { computed, defineProps, provide, ref, watch } from "vue";

import { createI18n } from "../utils/i18n";
import * as messages from "../locales/index";
import type { FeedbackWidgetConfig } from "../config";
import { configProps } from "../config";
import { configInjectionKey, i18nInjectionKey } from "../utils/injectionKeys";

import FeedbackButton from "../components/FeedbackButton.vue";
import FeedbackDialog from "../components/FeedbackDialog.vue";

// Accept a shared reactive config object (dev mode) or individual props (production).
const props = defineProps<{
  apiUrl?: string;
  fallbackLocale?: string;
  faqUrl?: string | null;
  locale?: string;
  config?: FeedbackWidgetConfig;
}>();

const { config: sharedConfig } = props;

// Prefer the shared reactive config when provided (dev mode), otherwise fall back
// to individual props. This lets ConfigEditor and FeedbackWidget share one object.
const liveConfig = computed<FeedbackWidgetConfig>(() => {
  if (sharedConfig) {
    return sharedConfig as unknown as FeedbackWidgetConfig;
  }
  return {
    apiUrl: props.apiUrl ?? configProps.apiUrl.default,
    fallbackLocale: props.fallbackLocale ?? configProps.fallbackLocale.default,
    faqUrl: props.faqUrl ?? configProps.faqUrl.default,
    locale: props.locale ?? configProps.locale.default,
  };
});

const resolvedConfig = liveConfig;

const i18n = computed(() => {
  return createI18n({
    locale: resolvedConfig.value.locale,
    fallbackLocale: resolvedConfig.value.fallbackLocale,
    messages,
  });
});

provide(configInjectionKey, resolvedConfig);
provide(i18nInjectionKey, i18n);

const showDialog = ref(false);
const buttonFocus = ref(false);

watch(showDialog, (newVal) => {
  if (newVal === false) {
    buttonFocus.value = true;
  }
});
</script>

<template>
  <div class="europeana-feedback-container">
    <slot name="header" />
    <div class="europeana-feedback-widget">
      <FeedbackDialog v-if="showDialog" @hide="showDialog = false" />
      <FeedbackButton
        v-else
        :button-focus="buttonFocus"
        @click="showDialog = true"
      />
    </div>
  </div>
</template>

<style lang="scss">
@import "../assets/style";
</style>
