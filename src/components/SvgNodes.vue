<script lang="ts" setup>
import type { SvgNode } from "@/types/SvgIcon";

defineOptions({ name: "SvgNodes" });

const { nodes } = defineProps<{
  nodes: SvgNode[];
}>();
</script>

<template>
  <component :is="node.tag" v-for="(node, index) in nodes" :key="index" v-bind="node.attributes">
    <svg-nodes v-if="node.children.length" :nodes="node.children" />
  </component>
</template>
