<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import { useRoute } from "vue-router";
import GalleryThumbnail from "@/components/GalleryThumbnail.vue";
import SText from "@/components/c/sText.vue";
import type { GalleryItem } from "@/types/GalleryItem";

const { item } = defineProps<{
  item: GalleryItem;
}>();

const themeVars = useThemeVars();
const route = useRoute();

const detail = computed(() => [item.author.username, item.game].filter(Boolean).join(", "));
</script>

<template>
  <router-link :to="{ query: { ...route.query, media: item.id } }" class="gallery-tile">
    <gallery-thumbnail :item="item" class="thumbnail" />
    <strong class="title">{{ item.title }}</strong>
    <s-text depth="3" tag="div">{{ detail }}</s-text>
  </router-link>
</template>

<style lang="scss" scoped>
.gallery-tile {
  display: block;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  outline: none;

  .thumbnail {
    margin-bottom: 0.75rem;
    border-radius: 1.25rem;
    transition: box-shadow 0.2s;
  }

  .title {
    display: block;
    overflow: hidden;
    font-size: 1.0625rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover .thumbnail,
  &:focus-visible .thumbnail {
    box-shadow: 0 0 0 3px v-bind("themeVars.primaryColor");
  }
}
</style>
