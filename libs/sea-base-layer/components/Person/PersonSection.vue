<script setup>
import parseMarkdown from "../../utils/markdown/parse.js";

defineProps({
  /**
   * Title for display as heading
   */
  title: {
    type: String,
    default: null,
  },
  /**
   * Heading title level to use. Override default for when used in subsection to keep correct heading structure.
   */
  titleTag: {
    type: String,
    default: "h2",
  },
  /**
   * Description, displays under title
   */
  description: {
    type: String,
    default: null,
  },
  /**
   * List of person entries
   */
  people: {
    type: Array,
    required: true,
  },
  /**
   * Show or hide person contact buttons
   */
  showContactButtons: {
    type: Boolean,
    default: true,
  },
});
</script>

<template>
  <div class="person-section mb-5">
    <div v-if="title || description" class="row text-center mb-4 mb-4k-5">
      <component :is="titleTag" v-if="title">{{ title }}</component>
      <!-- eslint-disable vue/no-v-html -->
      <div v-if="description" v-html="parseMarkdown(description)" />
      <!-- eslint-enable vue/no-v-html -->
    </div>
    <div
      class="row justify-content-center g-4 g-4k-5 row-cols-2 row-cols-md-3 row-cols-lg-5"
    >
      <PersonCard
        v-for="(person, index) in people"
        :key="index"
        class="col"
        :image="person.image"
        :name="person.name"
        :label="person.label"
        :email="person.email"
        :linked-in-url="person.linkedInUrl"
        :show-contact-buttons="showContactButtons"
        :lazy="true"
      />
    </div>
  </div>
</template>
<style lang="scss" scoped>
.authored-section {
  text-align: center;

  .col {
    margin-left: 0;
    margin-right: 0;
  }
}
</style>
