<script setup lang="ts">
import { computed } from "vue";
import { locales } from "../utils/i18n";

const props = defineProps<{
  config: {
    apiUrl: string;
    fallbackLocale: string;
    faqUrl: string | null;
    locale: string;
  };
}>();

const emit = defineEmits<{
  "update:apiUrl": [value: string];
  "update:fallbackLocale": [value: string];
  "update:faqUrl": [value: string | null];
  "update:locale": [value: string];
}>();

const apiUrl = computed({
  get: () => props.config.apiUrl,
  set: (v: string) => emit("update:apiUrl", v),
});

const fallbackLocale = computed({
  get: () => props.config.fallbackLocale,
  set: (v: string) => emit("update:fallbackLocale", v),
});

const faqUrl = computed({
  get: () => props.config.faqUrl,
  set: (v: string | null) => emit("update:faqUrl", v),
});

const locale = computed({
  get: () => props.config.locale,
  set: (v: string) => emit("update:locale", v),
});
</script>

<template>
  <div class="europeana-feedback-container">
    <div class="config-editor">
      <h4>Configuration</h4>
      <form class="europeana-feedback-form" @submit.prevent>
        <div class="d-flex flex-wrap">
          <div class="form-fields">
            <div>
              <label for="apiUrl">API URL</label>
              <input id="apiUrl" v-model="apiUrl" class="form-control" />
            </div>
            <div>
              <label for="fallbackLocale">Fallback locale</label>
              <select
                id="fallbackLocale"
                v-model="fallbackLocale"
                class="form-control"
              >
                <option v-for="locale in locales" :key="locale" :value="locale">
                  {{ locale }}
                </option>
              </select>
            </div>
            <div>
              <label for="faqUrl">FAQ URL</label>
              <input id="faqUrl" v-model="faqUrl" class="form-control" />
            </div>
            <div>
              <label for="locale">Locale</label>
              <select id="locale" v-model="locale" class="form-control">
                <option v-for="locale in locales" :key="locale" :value="locale">
                  {{ locale }}
                </option>
              </select>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped lang="scss">
@import "../assets/style";

.config-editor {
  background: #f8f9fa;
  padding: 1rem;
  margin-bottom: 1rem;
}
</style>
