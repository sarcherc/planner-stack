<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import html2canvas from 'html2canvas'
import PlannerEditor from './components/PlannerEditor.vue'
import PreviewCanvas from './components/PreviewCanvas.vue'
import ExportModal from './components/ExportModal.vue'
import {
  prepareCrispSvgsForExport,
  replaceOutlinedImagesForExport,
  replaceSvgsForExport,
} from './utils/cutoutOutline'
import {
  ASPECT_RATIOS,
  BG_THEMES,
  MAX_PLANNERS,
  SAMPLE_STATE,
  TEMPLATE_STYLES,
  createEmptyPlanner,
} from './constants/plannerOptions'

const STORAGE_KEY = 'planner-stack-2027-v1'

const state = reactive({
  handle: '',
  subtitle: '',
  template: 'grid',
  bgTheme: 'cream',
  aspectRatio: '9:16',
  stickerWhiteBorder: true,
  planners: [],
})

const previewRef = ref(null)
const isGenerating = ref(false)
const previewImageUrl = ref('')
const showResultModal = ref(false)
const exportError = ref('')

const currentRatio = computed(
  () => ASPECT_RATIOS.find((r) => r.id === state.aspectRatio) || ASPECT_RATIOS[0]
)

function applyState(source) {
  state.handle = source.handle ?? ''
  state.subtitle = source.subtitle ?? ''
  const incomingTemplate = source.template ?? 'grid'
  state.template = incomingTemplate === 'minimal' ? 'collage' : incomingTemplate
  state.bgTheme = source.bgTheme ?? 'cream'
  state.aspectRatio = source.aspectRatio ?? '9:16'
  state.stickerWhiteBorder = source.stickerWhiteBorder ?? true
  state.planners = Array.isArray(source.planners)
    ? source.planners.map((p) => ({ ...p }))
    : []
}

onMounted(() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      applyState(JSON.parse(saved))
      return
    }
  } catch (err) {
    console.warn('讀取 localStorage 失敗，將載入預設範例:', err)
  }
  applyState(SAMPLE_STATE)
})

watch(
  state,
  (val) => {
    try {
      // Do not persist Base64 photos in localStorage to avoid quota/performance issues
      const sanitized = {
        ...val,
        planners: val.planners.map(({ photo, ...rest }) => rest),
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized))
    } catch (err) {
      console.warn('寫入 localStorage 失敗:', err)
    }
  },
  { deep: true }
)

function loadSample() {
  applyState(SAMPLE_STATE)
}

function clearAll() {
  state.handle = ''
  state.subtitle = ''
  state.planners = []
}

function addPlanner() {
  if (state.planners.length >= MAX_PLANNERS) return null
  const item = createEmptyPlanner()
  state.planners.push(item)
  return item.id
}

function removePlanner(index) {
  state.planners.splice(index, 1)
}

function movePlanner({ index, direction }) {
  const targetIndex = index + direction
  if (targetIndex < 0 || targetIndex >= state.planners.length) return
  const [moved] = state.planners.splice(index, 1)
  state.planners.splice(targetIndex, 0, moved)
}

function updatePlanner({ index, planner }) {
  state.planners[index] = planner
}

function triggerDownload() {
  if (!previewImageUrl.value) return
  const link = document.createElement('a')
  link.download = `my-2027-planners-${Date.now()}.png`
  link.href = previewImageUrl.value
  link.click()
}

async function exportImage() {
  const targetEl = previewRef.value?.getCaptureElement?.()
  if (!targetEl || isGenerating.value) return

  isGenerating.value = true
  exportError.value = ''

  try {
    await document.fonts.ready
    const renderedSvgs = await prepareCrispSvgsForExport(targetEl, 3)

    const canvas = await html2canvas(targetEl, {
      scale: 3,
      useCORS: true,
      backgroundColor: null,
      onclone: (_doc, clonedEl) => {
        clonedEl.style.transform = 'none'
        replaceOutlinedImagesForExport(targetEl, _doc, clonedEl, 3)
        replaceSvgsForExport(_doc, clonedEl, renderedSvgs)
      },
    })

    const dataUrl = canvas.toDataURL('image/png')
    previewImageUrl.value = dataUrl
    showResultModal.value = true
    triggerDownload()
  } catch (err) {
    console.error('生成圖片失敗:', err)
    exportError.value = '生成圖片時發生錯誤，請再試一次。'
  } finally {
    isGenerating.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col stationery-page-bg text-[#222222]">
    <!-- Top Header -->
    <header class="border-b border-[#E4E4EF] bg-white">
      <div class="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <span class="rounded-md bg-[#A6622B] px-2 py-0.5 text-[11px] font-medium tracking-wider text-white">
              2027 MVP
            </span>
            <h1 class="font-serif-tc text-lg sm:text-xl font-bold text-[#222222]">
              2027 我的手帳陣容
            </h1>
          </div>
          <p class="text-xs sm:text-sm text-[#666666] mt-0.5">
            手帳會議完成 ! 輸入明年的手帳組合，一鍵生成 IG / Threads 分享的陣容圖
          </p>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="loadSample"
            class="rounded-xl border border-[#E4E4EF] bg-[#F1F5FB] px-3 py-1.5 text-xs font-semibold text-[#6E380B] hover:bg-[#E6ECF7] transition"
          >
            載入範例
          </button>
          <button
            type="button"
            @click="clearAll"
            class="rounded-xl border border-[#E4E4EF] bg-white px-3 py-1.5 text-xs font-medium text-[#A85848] hover:bg-[#FDF4F2] transition"
          >
            清空
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 pb-24 lg:pb-10">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left Column (45% -> 5 cols): Controls -->
        <div class="lg:col-span-5 space-y-5">
          <PlannerEditor
            v-model:handle="state.handle"
            v-model:subtitle="state.subtitle"
            :planners="state.planners"
            @add-planner="addPlanner"
            @remove-planner="removePlanner"
            @move-planner="movePlanner"
            @update-planner="updatePlanner"
          />

          <!-- Desktop Style Controls -->
          <section class="hidden lg:block rounded-2xl border border-[#E4E4EF] bg-white p-5 shadow-xs space-y-4">
            <h2 class="font-serif-tc text-base font-semibold text-[#222222] flex items-center gap-2">
              <span class="inline-block w-1.5 h-4 rounded-full bg-[#A6622B]"></span>
              版面與視覺風格
            </h2>

            <!-- Template Style -->
            <div>
              <label class="block text-xs font-medium text-[#666666] mb-2">模板風格</label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="tpl in TEMPLATE_STYLES"
                  :key="tpl.id"
                  type="button"
                  @click="state.template = tpl.id"
                  :class="[
                    'rounded-xl border p-2.5 text-left transition',
                    state.template === tpl.id
                      ? 'border-[#A6622B] bg-[#A6622B]/8 ring-1 ring-[#A6622B]'
                      : 'border-[#E4E4EF] bg-[#F7F7FB] hover:border-[#A6622B]/40',
                  ]"
                >
                  <div class="text-xs font-semibold text-[#222222]">{{ tpl.name }}</div>
                  <div class="text-[10px] text-[#666666] mt-0.5 leading-tight">{{ tpl.desc }}</div>
                </button>
              </div>

              <!-- Optional White Sticker Border Toggle -->
              <label
                v-if="state.template === 'sticker'"
                class="mt-2.5 flex items-center justify-between rounded-xl border border-[#E4E4EF] bg-[#F7F7FB] px-3 py-2 cursor-pointer"
              >
                <span class="text-xs font-medium text-[#222222]">白色貼紙細邊框</span>
                <input
                  type="checkbox"
                  v-model="state.stickerWhiteBorder"
                  class="h-4 w-4 accent-[#A6622B] cursor-pointer"
                />
              </label>
            </div>

            <!-- Background Theme -->
            <div>
              <label class="block text-xs font-medium text-[#666666] mb-2">背景底色</label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="bg in BG_THEMES"
                  :key="bg.id"
                  type="button"
                  @click="state.bgTheme = bg.id"
                  :class="[
                    'flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition',
                    state.bgTheme === bg.id
                      ? 'border-[#A6622B] bg-[#A6622B]/8 ring-1 ring-[#A6622B]'
                      : 'border-[#E4E4EF] bg-[#F7F7FB] hover:border-[#A6622B]/40',
                  ]"
                >
                  <span
                    class="h-5 w-5 rounded-full border border-black/15 shrink-0"
                    :style="{ backgroundColor: bg.bg }"
                  ></span>
                  <span class="text-xs font-medium text-[#222222]">{{ bg.name }}</span>
                </button>
              </div>
            </div>

            <!-- Aspect Ratio -->
            <div>
              <label class="block text-xs font-medium text-[#666666] mb-2">圖片比例</label>
              <div class="grid grid-cols-3 gap-2">
                <button
                  v-for="r in ASPECT_RATIOS"
                  :key="r.id"
                  type="button"
                  @click="state.aspectRatio = r.id"
                  :class="[
                    'rounded-xl border px-3 py-2 text-center transition',
                    state.aspectRatio === r.id
                      ? 'border-[#A6622B] bg-[#A6622B] text-white'
                      : 'border-[#E4E4EF] bg-[#F1F5FB] text-[#6E380B] hover:border-[#A6622B]/40',
                  ]"
                >
                  <div class="text-xs font-semibold">{{ r.label }}</div>
                  <div
                    class="text-[10px]"
                    :class="state.aspectRatio === r.id ? 'text-white/85' : 'text-[#666666]'"
                  >
                    {{ r.sub }}
                  </div>
                </button>
              </div>
            </div>
          </section>
        </div>

        <!-- Right Column (55% -> 7 cols): Sticky Live Preview -->
        <div class="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div class="rounded-2xl border border-[#E4E4EF] workspace-pattern p-4 sm:p-6 flex flex-col items-center shadow-xs">
            <div class="w-full flex items-center justify-between mb-3">
              <span class="text-xs font-medium text-[#666666]">即時預覽 (Live Preview)</span>
              <span class="text-xs text-[#666666]">已自動暫存於瀏覽器</span>
            </div>

            <PreviewCanvas
              ref="previewRef"
              :handle="state.handle"
              :subtitle="state.subtitle"
              :planners="state.planners"
              :template="state.template"
              :bg-theme-id="state.bgTheme"
              :aspect-ratio-id="state.aspectRatio"
              :sticker-white-border="state.stickerWhiteBorder"
            />

            <!-- Mobile / Narrow Style Switcher -->
            <div class="lg:hidden w-full mt-5 space-y-3">
              <div>
                <div class="text-xs font-medium text-[#666666] mb-1.5">模板風格</div>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="tpl in TEMPLATE_STYLES"
                    :key="tpl.id"
                    type="button"
                    @click="state.template = tpl.id"
                    :class="[
                      'rounded-xl border px-3 py-2 text-xs font-medium transition',
                      state.template === tpl.id
                        ? 'border-[#A6622B] bg-[#A6622B] text-white'
                        : 'border-[#E4E4EF] bg-white text-[#222222]',
                    ]"
                  >
                    {{ tpl.name }}
                  </button>
                </div>

                <label
                  v-if="state.template === 'sticker'"
                  class="mt-2 inline-flex items-center gap-2 rounded-xl border border-[#E4E4EF] bg-white px-3 py-1.5 text-xs font-medium text-[#222222] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    v-model="state.stickerWhiteBorder"
                    class="h-3.5 w-3.5 accent-[#A6622B] cursor-pointer"
                  />
                  <span>白色貼紙細邊框</span>
                </label>
              </div>

              <div class="space-y-3">
                <div>
                  <div class="text-xs font-medium text-[#666666] mb-1.5">背景底色</div>
                  <div class="flex flex-wrap gap-2">
                    <button
                      v-for="bg in BG_THEMES"
                      :key="bg.id"
                      type="button"
                      @click="state.bgTheme = bg.id"
                      :class="[
                        'flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition',
                        state.bgTheme === bg.id
                          ? 'border-[#A6622B] bg-white ring-1 ring-[#A6622B] text-[#222222]'
                          : 'border-[#E4E4EF] bg-white/90 text-[#666666]',
                      ]"
                    >
                      <span
                        class="h-3.5 w-3.5 rounded-full border border-black/15"
                        :style="{ backgroundColor: bg.bg }"
                      ></span>
                      {{ bg.name }}
                    </button>
                  </div>
                </div>

                <div>
                  <div class="text-xs font-medium text-[#666666] mb-1.5">圖片比例</div>
                  <div class="flex gap-2">
                    <button
                      v-for="r in ASPECT_RATIOS"
                      :key="r.id"
                      type="button"
                      @click="state.aspectRatio = r.id"
                      :class="[
                        'flex-1 rounded-xl border px-2 py-1.5 text-center transition',
                        state.aspectRatio === r.id
                          ? 'border-[#A6622B] bg-[#A6622B] text-white'
                          : 'border-[#E4E4EF] bg-[#F1F5FB] text-[#6E380B]',
                      ]"
                    >
                      <div class="text-xs font-semibold">{{ r.label }}</div>
                      <div
                        class="text-[10px]"
                        :class="state.aspectRatio === r.id ? 'text-white/85' : 'text-[#666666]'"
                      >
                        {{ r.sub }}
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Desktop Export Button -->
            <div class="hidden lg:flex w-full justify-center mt-5">
              <button
                type="button"
                :disabled="isGenerating"
                @click="exportImage"
                class="w-full max-w-sm rounded-xl bg-[#A6622B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8A4F20] disabled:opacity-60"
              >
                {{ isGenerating ? '圖片生成中...' : '生成並下載圖片' }}
              </button>
            </div>

            <p v-if="exportError" class="mt-2 text-xs text-[#A85848]">
              {{ exportError }}
            </p>
          </div>
        </div>
      </div>

      <!-- Footer CTA -->
      <footer class="mt-10 rounded-2xl border border-[#E4E4EF] bg-white px-5 py-4 text-center">
        <p class="text-xs sm:text-sm text-[#666666]">
          <span>想搵香港邊間文具小店可以買手帳文具？</span>
          <a target="_blank"
            href="https://sarcherc.github.io/stationery-map/"
            class="block sm:inline mt-1 sm:mt-0 sm:ml-1 font-semibold text-[#A6622B] underline underline-offset-4 hover:text-[#6E380B]"
          >
            前往『文具小店地圖』探索 →
          </a>
        </p>
      </footer>
    </main>

    <!-- Mobile Fixed Bottom Action Bar -->
    <div class="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E4E4EF] bg-white/95 px-4 py-3">
      <button
        type="button"
        :disabled="isGenerating"
        @click="exportImage"
        class="w-full rounded-xl bg-[#A6622B] px-5 py-3 text-sm font-semibold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-60"
      >
        {{ isGenerating ? '圖片生成中...' : `生成圖片 (${currentRatio.label})` }}
      </button>
    </div>

    <!-- Export Preview Modal (iOS Safari / IG Browser Friendly) -->
    <ExportModal
      :show="showResultModal"
      :image-url="previewImageUrl"
      :aspect-ratio-label="currentRatio.label"
      @close="showResultModal = false"
      @download="triggerDownload"
    />
  </div>
</template>
