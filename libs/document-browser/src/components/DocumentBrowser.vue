<script setup>
import { computed, nextTick, ref, useId, watch, watchEffect } from "vue";
import { filesize } from "filesize";

const props = defineProps({
  /** Base URL to fetch directory listing from */
  url: {
    type: [String, null],
    default: null,
  },
  /** Enable radio selection mode */
  select: {
    type: Boolean,
    default: false,
  },
  /** Pre-fetched data. If not provided, the component will fetch from url */
  data: {
    type: [Array, null],
    default: null,
  },
  /** Bootstrap Collapse class for accordion behavior. Falls back to
   * window.bootstrap?.Collapse if not provided */
  bootstrapCollapse: {
    type: Function,
    default: null,
  },
  /** Translation function (i18n t). Used for "added" label and empty message */
  t: {
    type: Function,
    default: null,
  },
  /** Test translation key existence (i18n te). Defaults to always returning true */
  te: {
    type: Function,
    default: () => true,
  },
  /** Date formatting function (i18n d) */
  d: {
    type: Function,
    default: null,
  },
  /** Unique instance ID prefix. If not provided, a Vue-generated ID is used. */
  instanceId: {
    type: [String, null],
    default: null,
  },
  /** Callback invoked when the selected item changes (non-Vue context usage). */
  onSelect: {
    type: Function,
    default: null,
  },
});

const emit = defineEmits(["fetched"]);

// Use the provided instanceId, or generate a unique one via useId().
// Multiple instances on the same page get unique IDs. For stable
// SSR/CSR hydration, the component tree structure must not change
// between server and client rendering (no conditional wrappers that
// would shift tree position).
const resolvedInstanceId = computed(() => props.instanceId || useId());

const model = defineModel({
  type: String,
  default: null,
});

watch(model, (newValue) => {
  if (props.onSelect) {
    props.onSelect(newValue);
  }
});

// Internal data fetching state
const fetchedData = ref(null);
const error = ref(null);
const status = ref("pending");

const fetchData = async (url) => {
  try {
    status.value = "pending";
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Not Found");
    }
    fetchedData.value = await response.json();
    error.value = null;
    status.value = "success";
  } catch (e) {
    error.value = e;
    status.value = "error";
  }
};

// Use provided data or fetch internally
if (props.data !== null) {
  fetchedData.value = props.data;
  status.value = "success";
} else if (props.url) {
  fetchData(props.url);
}

// Re-fetch when url changes reactively
watch(
  () => props.url,
  (newUrl) => {
    if (newUrl) {
      fetchData(newUrl);
    }
  },
);

// Emit fetched event when status changes to success or error
watchEffect(() => {
  if (["success", "error"].includes(status.value)) {
    emit("fetched");
  }
});

const opened = ref(new Set());

const isOpen = (item) => opened.value.has(item.url);

watchEffect(() => {
  // If the model value indicates a pre-selected file/directory, open up
  // any parent directories to show the pre-selected in context
  if (
    model.value?.startsWith(props.url) &&
    model.value.length > props.url.length
  ) {
    const pathname = model.value.replace(props.url, "");
    const paths = pathname.split("/").filter(Boolean);
    if (paths.length > 1) {
      const dirUrl = `${props.url}${paths.shift()}/`;
      opened.value.add(dirUrl);
    }
  }
});

const itemURL = (item) => {
  const url = new URL(props.url);
  if (!singleFileName.value) {
    url.pathname = `${url.pathname}/${item.name}`;
  }
  if (item.type === "directory") {
    url.pathname = `${url.pathname}/`;
  }
  url.pathname = url.pathname.replaceAll("//", "/");
  return url.toString();
};

const singleFileName = computed(() => {
  if (!props.url || props.url.endsWith("/")) {
    return null;
  } else {
    return decodeURI(props.url.split("/").pop());
  }
});

const collapseRefs = ref([]);

const getCollapseInstanceById = (id) => {
  const element = collapseRefs.value.find((el) => el?.id === id);
  const CollapseClass =
    props.bootstrapCollapse ||
    (typeof window !== "undefined" ? window.bootstrap?.Collapse : null);
  if (!CollapseClass || !element) return null;
  return new CollapseClass(element);
};

const handleClickAccordionButton = (item) => {
  // When item already in opened, assume collapsed content is fetched and ready to be shown
  if (opened.value.has(item.url)) {
    const collapse = getCollapseInstanceById(item.collapseId);
    if (collapse) {
      collapse.toggle();
    }
  } else {
    opened.value.add(item.url);
    // Showing the collapsed content will be triggered in handleFetched
  }
};

const handleFetched = async (collapseId) => {
  await nextTick();
  const collapse = getCollapseInstanceById(collapseId);
  if (collapse) {
    collapse.show();
  }
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  if (props.d) {
    return props.d(date, "numeric");
  }
  return date.toLocaleString("en-GB");
};

const fileInfo = (item) => {
  if (item.type === "file") {
    const hasAddedTranslation = props.te?.("added");
    const dateString = hasAddedTranslation
      ? props.t?.("added", { date: formatDate(item.mtime) })
      : formatDate(item.mtime);
    const sizeString = `${filesize(item.size || 0)}`;
    return `${sizeString} \u2022 ${dateString}`;
  }
  return undefined;
};

const itemDisplay = (item, index) => ({
  collapseId: `${resolvedInstanceId.value}-collapse-${index}`,
  fileInfo: fileInfo(item),
  labelId: `${resolvedInstanceId.value}-label-${index}`,
  name: item.name,
  type: item.type,
  url: itemURL(item),
});

const items = computed(() =>
  [fetchedData.value]
    .flat()
    .filter(Boolean)
    .filter(
      (item) => !singleFileName.value || item.name === singleFileName.value,
    )
    .map(itemDisplay),
);
</script>

<template>
  <div class="europeana-document-browser-container">
    <div
      v-if="error"
      :key="'error'"
      class="error-message fst-italic p-3 p-4k-4"
    >
      {{
        te("documentBrowser.empty") ? t("documentBrowser.empty") : "Not Found"
      }}
    </div>
    <div
      v-else
      :id="resolvedInstanceId"
      :key="'accordion'"
      class="accordion accordion-flush"
    >
      <div
        v-for="(item, index) in items"
        :key="item.url"
        class="accordion-item mx-md-3 mx-4k-4"
      >
        <template v-if="item.type === 'directory'">
          <div
            class="accordion-header py-3 my-4k-3 px-2 ps-md-1 ps-4k-2"
            :class="{ 'd-flex align-items-start': select }"
          >
            <input
              v-if="select"
              v-model="model"
              class="form-check-input mt-1 me-2 me-4k-3"
              type="radio"
              :value="item.url"
              :aria-labelledby="item.labelId"
            />
            <button
              :id="select ? item.labelId : undefined"
              class="accordion-button collapsed align-items-start p-0"
              type="button"
              aria-expanded="false"
              :aria-controls="item.collapseId"
              @click.stop="handleClickAccordionButton(item)"
            >
              <span class="icon-chevron me-2 me-4k-3" />
              <span class="icon-folder me-2 me-4k-3" />
              {{ item.name }}
            </button>
          </div>
          <div
            :id="item.collapseId"
            :ref="
              (el) => {
                collapseRefs[index] = el;
              }
            "
            class="accordion-collapse collapse"
          >
            <div class="accordion-body">
              <DocumentBrowser
                v-if="isOpen(item)"
                v-model="model"
                :url="item.url"
                :select="select"
                :bootstrap-collapse="bootstrapCollapse"
                :t="t"
                :te="te"
                :d="d"
                :instance-id="item.collapseId"
                @fetched="handleFetched(item.collapseId)"
              />
            </div>
          </div>
        </template>
        <div
          v-else-if="item.type === 'file'"
          class="file-link py-3 my-4k-3 px-2 ps-md-1 ps-4k-2"
          :class="{ 'd-flex align-items-start': select }"
        >
          <input
            v-if="select"
            v-model="model"
            class="form-check-input mt-1 me-2 me-4k-3"
            type="radio"
            :value="item.url"
            :aria-labelledby="item.labelId"
          />
          <div :class="{ 'flex-grow-1': select }">
            <a
              :href="item.url"
              target="_blank"
              class="text-decoration-none d-flex"
            >
              <span class="icon-file align-self-start me-2 me-4k-3" />
              <span
                :id="select ? item.labelId : undefined"
                class="link-text me-2 me-4k-3"
                >{{ item.name }}</span
              >
              <span class="icon-download-circle ms-auto" />
            </a>
            <div class="file-info ms-4 ms-4k-5">{{ item.fileInfo }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
