<script setup lang="ts">
import { computed, inject, onMounted, onUnmounted, ref } from "vue";
import feedbackIcon from "@europeana/style/img/icons/feedback.svg?url";

import { i18nInjectionKey } from "../utils/injectionKeys";

const i18n = inject(i18nInjectionKey)!;

const props = defineProps({
  buttonFocus: {
    type: Boolean,
    default: false,
  },
});

const button = ref<HTMLButtonElement | null>(null);
const bigButton = ref(true);

onMounted(() => {
  window.addEventListener("scroll", shrinkButton, { once: true });

  if (props.buttonFocus === true) {
    button.value?.focus();
  }
});

onUnmounted(() => {
  window.removeEventListener("scroll", shrinkButton);
});

const shrinkButton = () => (bigButton.value = false);

const buttonClasses = computed(() => {
  return {
    big: bigButton.value,
  };
});
</script>

<template>
  <button
    ref="button"
    type="button"
    :aria-label="i18n.t('feedback')"
    class="btn btn-primary btn-lg europeana-feedback-button text-decoration-none"
    :class="buttonClasses"
    @mouseover="bigButton = true"
    @mouseleave="bigButton = false"
  >
    <img
      :src="feedbackIcon"
      class="icon-ic-feedback d-inline-flex"
      width="20px"
      height="20px"
      viewBox="0 0 32 32"
      alt=""
    />
    <span class="europeana-feedback-button-text">{{ i18n.t("feedback") }}</span>
  </button>
</template>
