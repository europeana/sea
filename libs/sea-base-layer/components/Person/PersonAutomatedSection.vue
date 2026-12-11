<script setup>
import PersonSection from "../Person/PersonSection";
import contactsByGroupIdentifierGraphql from "@/graphql/queries/contactsByGroupIdentifier.graphql";
import { camelCase } from "lodash-es";

const route = useRoute();
const contentful = inject("$contentful");
const { localeProperties, t } = useI18n();

const ROLES = ["roleChair", "roleViceChair", "roleTreasurer"];

const props = defineProps({
  /**
   * Automated person group data (identifier, headline, text)
   */
  section: {
    type: Object,
    default: () => {},
  },
  /**
   * Heading title level to use. Override default for when used in subsection to keep correct heading structure.
   */
  titleTag: {
    type: String,
    default: "h2",
  },
});

const groupIdentifier = computed(() => {
  return props.section.identifier;
});

const personRole = (contact) => {
  return ROLES.find((role) => contact[role]?.includes(groupIdentifier?.value));
};

const roleLabel = (role) => {
  return role && t(`person.${role}`);
};
const peopleWithRoles = (contacts) => {
  return sortByRole(
    contacts.map((contact) => {
      const role = personRole(contact);
      return { ...contact, role: role, label: roleLabel(role) };
    }),
  );
};
const sortByRole = (contacts) => {
  return contacts.sort((x, y) => {
    const xIndex = x.role ? ROLES.indexOf(x.role) : ROLES.length;
    const yIndex = y.role ? ROLES.indexOf(y.role) : ROLES.length;

    return xIndex - yIndex;
  });
};

const variables = {
  groupIdentifier: groupIdentifier?.value,
  locale: localeProperties.value.language,
  preview: route.query?.mode === "preview",
};

const { data: people } = await useAsyncData(
  `personAutomatedSection:${camelCase(groupIdentifier?.value)}`,
  async () => {
    const response = await contentful.query(
      contactsByGroupIdentifierGraphql,
      variables,
    );
    const contactItems = response?.data?.zohoContactCollection?.items;
    return peopleWithRoles(contactItems);
  },
);
</script>
<template>
  <PersonSection
    :title="section.headline"
    :desciption="section.text"
    :people="people"
    :title-tag="titleTag"
  />
</template>
