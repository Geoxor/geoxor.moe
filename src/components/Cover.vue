<template>
  <div class="cursor-pointer box-content cover rounded-4px relative w-full">
    <div class="flex gap-2 bg-white text-text">
      <a v-if="cover" target="_blank" rel="noopener" :href="cover.original">
        <img
          class="w-full h-full aspect-square object-cover"
          :src="src"
          :alt="cover.name"
          loading="lazy"
          decoding="async"
          @error="failed = true"
        />
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { Cover } from "~/interfaces";

const props = defineProps<{
  cover?: Cover;
}>();

const failed = ref(false);

// /covers/stardust.png -> /covers/thumbs/stardust.webp
const preview = computed(() => {
  const c = props.cover;
  if (!c) return undefined;
  if (c.preview) return c.preview;
  return c.original.replace(/^(.*\/)([^/]+)\.\w+$/, "$1thumbs/$2.webp");
});

// if a thumbnail is missing, fall back to the original instead of a broken image
const src = computed(() => (failed.value ? props.cover?.original : preview.value));
</script>