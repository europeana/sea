import { createApp, reactive } from "vue";

import FeedbackWidget from "./components/FeedbackWidget.vue";
import ConfigEditor from "./components/ConfigEditor.vue";

const container = document.querySelector<HTMLElement>(
  "#europeana-feedback-widget",
);
if (container) {
  // Shared reactive config — both editor and widget read/write the same object,
  // so changes in the editor are reflected immediately in the widget.
  const config = reactive<{
    apiUrl: string;
    fallbackLocale: string;
    faqUrl: string | null;
    locale: string;
  }>({
    apiUrl: "http://localhost:6173/feedback",
    fallbackLocale: "en",
    faqUrl: "https://www.europeana.eu/faq",
    locale: "en",
  });

  // Mount the editor above the widget for live preview.
  const editorWrapper = document.createElement("div");
  container.parentNode?.insertBefore(editorWrapper, container);

  const editorApp = createApp(ConfigEditor, {
    config,
    "onUpdate:apiUrl": (v: string) => {
      config.apiUrl = v;
    },
    "onUpdate:fallbackLocale": (v: string) => {
      config.fallbackLocale = v;
    },
    "onUpdate:faqUrl": (v: string | null) => {
      config.faqUrl = v;
    },
    "onUpdate:locale": (v: string) => {
      config.locale = v;
    },
  });
  editorApp.mount(editorWrapper);

  const widgetApp = createApp(FeedbackWidget, { config });
  widgetApp.mount(container);
}
