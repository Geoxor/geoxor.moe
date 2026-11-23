<template>
  <div class="flex h-full justify-center items-center">
    <div
      class="p-16 w-full h-full overflow-hidden flex items-center justify-center relative"
    >
      <!-- Background video -->
      <div class="absolute inset-0 transform scale-115 filter blur-4px opacity-75">
        <video
          class="w-full h-full object-cover opacity-100"
          src="../assets/videos/ren.webm"
          autoplay
          muted
          loop
          playsinline
        />
      </div>

      <RENLogo class="absolute transform -translate-x-6px" :color="0xffffff" style="mix-blend-mode: screen;" />
    </div>
  </div>
</template>

<script setup lang="ts">
import RENLogo from './RENLogo.vue'
</script>