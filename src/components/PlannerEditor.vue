<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import {
  BRAND_PRESETS,
  COLOR_SWATCHES,
  FORMAT_OPTIONS,
  MAX_PLANNERS,
  SIZE_OPTIONS,
  SUBTITLE_PRESETS,
  USAGE_OPTIONS,
} from '../constants/plannerOptions'
import { compressImageToBase64 } from '../utils/imageCompress'

const props = defineProps({
  handle: { type: String, required: true },
  subtitle: { type: String, required: true },
  planners: { type: Array, required: true },
})

const emit = defineEmits([
  'update:handle',
  'update:subtitle',
  'add-planner',
  'remove-planner',
  'move-planner',
  'update-planner',
])

const expandedId = ref(props.planners[0]?.id ?? null)
const customBrandMode = ref({})
const uploadingMap = ref({})
const uploadErrorMap = ref({})
const pendingDelete = ref(null)

function requestDelete(planner) {
  pendingDelete.value = {
    id: planner.id,
    name: planner.name?.trim() || '未命名手帳',
  }
}

function cancelDelete() {
  pendingDelete.value = null
}

function confirmDelete() {
  if (!pendingDelete.value) return
  const targetId = pendingDelete.value.id
  const idx = props.planners.findIndex((p) => p.id === targetId)
  if (idx !== -1) {
    if (expandedId.value === targetId) {
      expandedId.value = null
    }
    emit('remove-planner', idx)
  }
  pendingDelete.value = null
}

function onKeydown(event) {
  if (event.key === 'Escape' && pendingDelete.value) {
    cancelDelete()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})

function toggleExpand(id) {
  expandedId.value = expandedId.value === id ? null : id
}

function handleAdd() {
  const newId = emit('add-planner')
  if (typeof newId === 'string') {
    expandedId.value = newId
  }
}

function updateField(index, field, value) {
  const updated = { ...props.planners[index], [field]: value }
  emit('update-planner', { index, planner: updated })
}

function onBrandSelect(index, planner, value) {
  if (value === '__custom__') {
    customBrandMode.value[planner.id] = true
    updateField(index, 'name', '')
  } else {
    customBrandMode.value[planner.id] = false
    updateField(index, 'name', value)
  }
}

function isCustomBrand(planner) {
  return customBrandMode.value[planner.id] || (planner.name && !BRAND_PRESETS.includes(planner.name))
}

function displaySize(planner) {
  return planner.size === '自訂' && planner.customSize ? planner.customSize : planner.size
}

async function onPhotoSelected(index, planner, event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return

  uploadingMap.value[planner.id] = true
  uploadErrorMap.value[planner.id] = ''

  try {
    const base64 = await compressImageToBase64(file, 600, 0.85)
    updateField(index, 'photo', base64)
  } catch (err) {
    uploadErrorMap.value[planner.id] = err?.message || '圖片處理失敗，請再試一次'
  } finally {
    uploadingMap.value[planner.id] = false
  }
}

function removePhoto(index, planner) {
  uploadErrorMap.value[planner.id] = ''
  updateField(index, 'photo', '')
}

function generateSubtitle() {
  const candidates = SUBTITLE_PRESETS.filter((item) => item !== props.subtitle.trim())
  const pool = candidates.length > 0 ? candidates : SUBTITLE_PRESETS
  const picked = pool[Math.floor(Math.random() * pool.length)]
  emit('update:subtitle', picked)
}
</script>

<template>
  <div class="space-y-5">
    <!-- 基本資料設定 -->
    <section class="rounded-2xl border border-[#E4E4EF] bg-white p-4 sm:p-5 shadow-xs">
      <h2 class="font-serif-tc text-base font-semibold text-[#222222] mb-3 flex items-center gap-2">
        <span class="inline-block w-1.5 h-4 rounded-full bg-[#A6622B]"></span>
        基本資料設定
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-stretch">
        <div class="flex flex-col justify-between">
          <div class="min-h-6 flex items-center mb-1.5">
            <label class="block text-xs font-medium text-[#666666]">
              稱呼 / IG Handle（選填）
            </label>
          </div>
          <input
            type="text"
            :value="handle"
            @input="emit('update:handle', $event.target.value)"
            placeholder="例如 @s.archer.c 或留空"
            maxlength="32"
            class="w-full rounded-xl border border-[#E4E4EF] bg-[#F7F7FB] px-3 py-2 text-sm text-[#222222] placeholder-[#9A9AAA] focus:border-[#A6622B] focus:bg-white focus:outline-none"
          />
        </div>
        <div class="flex flex-col justify-between">
          <div class="min-h-6 flex items-center justify-between gap-2 mb-1.5">
            <label class="block text-xs font-medium text-[#666666]">
              2027 年度關鍵字 / 副標題
            </label>
            <button
              type="button"
              @click="generateSubtitle"
              class="shrink-0 whitespace-nowrap rounded-lg border border-[#E4E4EF] bg-[#F1F5FB] px-2 py-0.5 text-[11px] font-semibold text-[#6E380B] hover:border-[#A6622B]/50 transition"
            >
              ✨ 隨機靈感
            </button>
          </div>
          <input
            type="text"
            :value="subtitle"
            @input="emit('update:subtitle', $event.target.value)"
            placeholder="例如：慢活記錄・專注與留白"
            maxlength="40"
            class="w-full rounded-xl border border-[#E4E4EF] bg-[#F7F7FB] px-3 py-2 text-sm text-[#222222] placeholder-[#9A9AAA] focus:border-[#A6622B] focus:bg-white focus:outline-none"
          />
        </div>
      </div>
    </section>

    <!-- 手帳清單管理 -->
    <section class="rounded-2xl border border-[#E4E4EF] bg-white p-4 sm:p-5 shadow-xs">
      <div class="flex items-center justify-between mb-3.5">
        <h2 class="font-serif-tc text-base font-semibold text-[#222222] flex items-center gap-2">
          <span class="inline-block w-1.5 h-4 rounded-full bg-[#A6622B]"></span>
          手帳清單
          <span class="text-xs font-sans-tc font-normal text-[#666666]">
            ({{ planners.length }} / {{ MAX_PLANNERS }})
          </span>
        </h2>

        <button
          type="button"
          :disabled="planners.length >= MAX_PLANNERS"
          @click="handleAdd"
          class="rounded-xl bg-[#A6622B] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#8A4F20] disabled:cursor-not-allowed disabled:opacity-40"
        >
          + 新增手帳
        </button>
      </div>

      <div v-if="planners.length === 0" class="rounded-xl border border-dashed border-[#D6D6E5] bg-[#F7F7FB] p-6 text-center">
        <p class="text-sm text-[#666666] mb-3">尚未加入任何 2027 手帳</p>
        <button
          type="button"
          @click="handleAdd"
          class="rounded-xl bg-[#A6622B] px-4 py-2 text-xs font-medium text-white hover:bg-[#8A4F20]"
        >
          立即新增第一本手帳
        </button>
      </div>

      <!-- Accordion 摺疊清單 -->
      <div v-else class="space-y-2.5">
        <div
          v-for="(planner, index) in planners"
          :key="planner.id"
          class="overflow-hidden rounded-xl border border-[#E4E4EF] bg-white transition"
        >
          <!-- Accordion Header -->
          <div
            role="button"
            tabindex="0"
            @click="toggleExpand(planner.id)"
            @keydown.enter="toggleExpand(planner.id)"
            class="flex items-center justify-between gap-2 px-3.5 py-2.5 cursor-pointer hover:bg-[#F1F5FB]"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="flex flex-col items-center gap-0.5 shrink-0" @click.stop>
                <button
                  type="button"
                  :disabled="index === 0"
                  @click="emit('move-planner', { index, direction: -1 })"
                  @keydown.enter.stop
                  class="flex h-5 w-6 items-center justify-center rounded-md text-[#6E380B] hover:bg-[#E6ECF7] active:bg-[#DCE4F3] disabled:opacity-25 disabled:hover:bg-transparent disabled:cursor-not-allowed transition"
                  title="往上移"
                  aria-label="往上移"
                >
                  <svg
                    class="h-3.5 w-3.5"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M8 12.5V3.5M4.25 7.25L8 3.5l3.75 3.75" />
                  </svg>
                </button>
                <button
                  type="button"
                  :disabled="index === planners.length - 1"
                  @click="emit('move-planner', { index, direction: 1 })"
                  @keydown.enter.stop
                  class="flex h-5 w-6 items-center justify-center rounded-md text-[#6E380B] hover:bg-[#E6ECF7] active:bg-[#DCE4F3] disabled:opacity-25 disabled:hover:bg-transparent disabled:cursor-not-allowed transition"
                  title="往下移"
                  aria-label="往下移"
                >
                  <svg
                    class="h-3.5 w-3.5"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M8 3.5v9M4.25 8.75L8 12.5l3.75-3.75" />
                  </svg>
                </button>
              </div>
              <span
                class="h-4 w-4 shrink-0 rounded-full border border-black/15"
                :style="{ backgroundColor: planner.color }"
              ></span>
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-[#222222]">
                  {{ planner.name || '未命名手帳' }}
                </p>
                <p class="truncate text-xs text-[#666666]">
                  {{ displaySize(planner) }} · {{ planner.format }} · {{ planner.usage }}
                </p>
              </div>
            </div>

            <div class="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                @click.stop="requestDelete(planner)"
                @keydown.enter.stop
                class="rounded-lg px-2 py-1 text-xs text-[#A85848] hover:bg-[#A85848]/10 transition"
                title="刪除這本手帳"
              >
                刪除
              </button>
              <span class="text-xs text-[#666666] w-4 text-center">
                {{ expandedId === planner.id ? '▲' : '▼' }}
              </span>
            </div>
          </div>

          <!-- Accordion Body -->
          <div
            v-show="expandedId === planner.id"
            class="border-t border-[#E4E4EF] bg-white p-3.5 space-y-3"
          >
            <!-- 牌子 / 名稱 -->
            <div>
              <label class="block text-xs font-medium text-[#666666] mb-1">牌子 / 名稱</label>
              <div class="flex flex-col sm:flex-row gap-2">
                <select
                  :value="isCustomBrand(planner) ? '__custom__' : planner.name"
                  @change="onBrandSelect(index, planner, $event.target.value)"
                  class="flex-1 rounded-xl border border-[#E4E4EF] bg-[#F7F7FB] px-3 py-2 text-sm text-[#222222] focus:border-[#A6622B] focus:bg-white focus:outline-none"
                >
                  <option v-for="brand in BRAND_PRESETS" :key="brand" :value="brand">
                    {{ brand }}
                  </option>
                  <option value="__custom__">✏️ 自訂輸入名稱...</option>
                </select>
                <input
                  v-if="isCustomBrand(planner)"
                  type="text"
                  :value="planner.name"
                  @input="updateField(index, 'name', $event.target.value)"
                  placeholder="輸入手帳牌子或名稱"
                  maxlength="36"
                  class="flex-1 rounded-xl border border-[#E4E4EF] bg-[#F7F7FB] px-3 py-2 text-sm text-[#222222] focus:border-[#A6622B] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <!-- 尺寸 & 內頁格式 -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium text-[#666666] mb-1">尺寸</label>
                <select
                  :value="planner.size"
                  @change="updateField(index, 'size', $event.target.value)"
                  class="w-full rounded-xl border border-[#E4E4EF] bg-[#F7F7FB] px-3 py-2 text-sm text-[#222222] focus:border-[#A6622B] focus:bg-white focus:outline-none"
                >
                  <option v-for="size in SIZE_OPTIONS" :key="size" :value="size">
                    {{ size }}
                  </option>
                </select>
                <input
                  v-if="planner.size === '自訂'"
                  type="text"
                  :value="planner.customSize"
                  @input="updateField(index, 'customSize', $event.target.value)"
                  placeholder="輸入自訂尺寸 (如 B5)"
                  maxlength="20"
                  class="mt-2 w-full rounded-xl border border-[#E4E4EF] bg-[#F7F7FB] px-3 py-1.5 text-sm text-[#222222] focus:border-[#A6622B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-[#666666] mb-1">內頁格式</label>
                <select
                  :value="planner.format"
                  @change="updateField(index, 'format', $event.target.value)"
                  class="w-full rounded-xl border border-[#E4E4EF] bg-[#F7F7FB] px-3 py-2 text-sm text-[#222222] focus:border-[#A6622B] focus:bg-white focus:outline-none"
                >
                  <option v-for="fmt in FORMAT_OPTIONS" :key="fmt" :value="fmt">
                    {{ fmt }}
                  </option>
                </select>
              </div>
            </div>

            <!-- 用途標籤 -->
            <div>
              <label class="block text-xs font-medium text-[#666666] mb-1.5">用途標籤</label>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="tag in USAGE_OPTIONS"
                  :key="tag"
                  type="button"
                  @click="updateField(index, 'usage', tag)"
                  :class="[
                    'rounded-full px-3 py-1 text-xs font-medium transition border',
                    planner.usage === tag
                      ? 'bg-[#A6622B] text-white border-[#A6622B]'
                      : 'bg-[#F1F5FB] text-[#6E380B] border-[#E4E4EF] hover:border-[#A6622B]/50',
                  ]"
                >
                  {{ tag }}
                </button>
              </div>
            </div>

            <!-- 代表色 / 封面色 -->
            <div>
              <label class="block text-xs font-medium text-[#666666] mb-1.5">代表色 / 封面色</label>
              <div class="flex flex-wrap items-center gap-2">
                <button
                  v-for="swatch in COLOR_SWATCHES"
                  :key="swatch.hex"
                  type="button"
                  :title="swatch.name"
                  @click="updateField(index, 'color', swatch.hex)"
                  class="h-7 w-7 rounded-full border transition-transform hover:scale-110"
                  :class="
                    planner.color.toLowerCase() === swatch.hex.toLowerCase()
                      ? 'ring-2 ring-[#A6622B] ring-offset-2 border-black/20'
                      : 'border-black/15'
                  "
                  :style="{ backgroundColor: swatch.hex }"
                ></button>

                <label
                  class="ml-1 flex items-center gap-1.5 rounded-full border border-[#E4E4EF] bg-[#F7F7FB] px-2.5 py-1 text-xs text-[#666666] cursor-pointer hover:border-[#A6622B]/50"
                >
                  <span>自訂</span>
                  <input
                    type="color"
                    :value="planner.color"
                    @input="updateField(index, 'color', $event.target.value)"
                    class="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                  />
                </label>
              </div>
            </div>

            <!-- 手帳實體照（選填） -->
            <div>
              <label class="block text-xs font-medium text-[#666666] mb-1.5">
                手帳實體照（選填，不存於瀏覽器紀錄）
              </label>
              <div class="flex items-center gap-3">
                <div
                  v-if="planner.photo"
                  class="h-12 w-12 shrink-0 rounded-xl border border-[#E4E4EF] bg-[#F7F7FB]"
                  :style="{
                    backgroundImage: `url(${planner.photo})`,
                    backgroundSize: 'contain',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                  }"
                ></div>

                <label
                  class="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4EF] bg-[#F1F5FB] px-3 py-1.5 text-xs font-semibold text-[#6E380B] cursor-pointer hover:border-[#A6622B]/50 transition"
                >
                  <span>
                    {{ uploadingMap[planner.id] ? '壓縮處理中...' : planner.photo ? '更換實體照' : '📷 上傳實體照' }}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    :disabled="Boolean(uploadingMap[planner.id])"
                    @change="onPhotoSelected(index, planner, $event)"
                    class="hidden"
                  />
                </label>

                <button
                  v-if="planner.photo"
                  type="button"
                  @click="removePhoto(index, planner)"
                  class="rounded-xl px-2.5 py-1.5 text-xs text-[#A85848] hover:bg-[#A85848]/10 transition"
                >
                  移除照片
                </button>
              </div>
              <p class="mt-1.5 text-[11px] text-[#7A7A8C] leading-snug">
                💡 小貼士：可先用手機相簿內置功能長按手帳「去背」並儲存再上傳，拼貼效果更佳！
              </p>
              <p v-if="uploadErrorMap[planner.id]" class="mt-1 text-xs text-[#A85848]">
                {{ uploadErrorMap[planner.id] }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 刪除確認視窗 -->
    <Teleport to="body">
      <div
        v-if="pendingDelete"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-confirm-title"
        @click.self="cancelDelete"
      >
        <div class="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl border border-[#E4E4EF]">
          <h3
            id="delete-confirm-title"
            class="font-serif-tc text-base font-semibold text-[#222222]"
          >
            確定要刪除這本手帳嗎？
          </h3>
          <p class="mt-2 text-xs leading-relaxed text-[#666666]">
            即將刪除「<span class="font-medium text-[#222222]">{{ pendingDelete.name }}</span>」，刪除後將無法復原此手帳的設定。
          </p>
          <div class="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              @click="cancelDelete"
              class="rounded-xl border border-[#E4E4EF] bg-[#F1F5FB] px-3.5 py-2 text-xs font-medium text-[#6E380B] hover:bg-[#E6ECF7] transition"
            >
              取消
            </button>
            <button
              type="button"
              @click="confirmDelete"
              class="rounded-xl bg-[#A85848] px-4 py-2 text-xs font-medium text-white hover:bg-[#8E4638] transition"
            >
              確認刪除
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
