<script setup>
defineProps({
  show: { type: Boolean, required: true },
  imageUrl: { type: String, required: true },
  aspectRatioLabel: { type: String, default: '9:16' },
})

const emit = defineEmits(['close', 'download'])
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
    @click.self="emit('close')"
  >
    <div class="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-xl border border-[#E4E4EF]">
      <div class="flex items-center justify-between mb-3">
        <div>
          <h3 class="font-serif-tc text-base font-semibold text-[#222222]">
            你的 2027 手帳陣容圖已生成
          </h3>
          <p class="text-xs text-[#666666] mt-0.5">
            手機 / IG 瀏覽器可「長按下方圖片」儲存到相簿
          </p>
        </div>
        <button
          type="button"
          @click="emit('close')"
          class="rounded-full w-8 h-8 flex items-center justify-center text-[#666666] hover:bg-[#F1F5FB]"
          aria-label="關閉"
        >
          ✕
        </button>
      </div>

      <div class="flex justify-center rounded-xl bg-[#F7F7FB] border border-[#E4E4EF] p-3 max-h-[60vh] overflow-auto">
        <img
          :src="imageUrl"
          alt="2027 Planner Line Up"
          class="max-h-[52vh] w-auto rounded-lg shadow-sm select-auto"
        />
      </div>

      <div class="mt-4 flex items-center justify-between gap-3">
        <span class="text-xs text-[#666666]">比例 {{ aspectRatioLabel }} · 高清 PNG</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="emit('close')"
            class="rounded-xl border border-[#E4E4EF] bg-[#F1F5FB] px-3.5 py-2 text-xs font-medium text-[#6E380B] hover:bg-[#E6ECF7]"
          >
            返回編輯
          </button>
          <button
            type="button"
            @click="emit('download')"
            class="rounded-xl bg-[#A6622B] px-4 py-2 text-xs font-medium text-white hover:bg-[#8A4F20]"
          >
            再次下載 PNG
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
