<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ASPECT_RATIOS, BG_THEMES } from '../constants/plannerOptions'

const props = defineProps({
  handle: { type: String, required: true },
  subtitle: { type: String, required: true },
  planners: { type: Array, required: true },
  template: { type: String, required: true },
  bgThemeId: { type: String, required: true },
  aspectRatioId: { type: String, required: true },
})

const captureRef = ref(null)
const wrapperRef = ref(null)
const previewScale = ref(1)

const theme = computed(
  () => BG_THEMES.find((t) => t.id === props.bgThemeId) || BG_THEMES[0]
)

const ratio = computed(
  () => ASPECT_RATIOS.find((r) => r.id === props.aspectRatioId) || ASPECT_RATIOS[0]
)

const displayTitle = computed(() => {
  const trimmed = props.handle.trim()
  return trimmed ? `${trimmed} · 2027` : 'My 2027 Stack'
})

const isDense = computed(() => props.planners.length >= 5)

// Adaptive grid columns & rows so 1-2 planners expand to fill the canvas
const gridLayoutStyle = computed(() => {
  const count = props.planners.length
  const r = ratio.value.id

  if (count <= 1) {
    return {
      gridTemplateColumns: '1fr',
      gridTemplateRows: '1fr',
    }
  }

  if (count === 2) {
    if (r === '9:16') {
      return {
        gridTemplateColumns: '1fr',
        gridTemplateRows: '1fr 1fr',
      }
    }
    return {
      gridTemplateColumns: '1fr 1fr',
      gridTemplateRows: '1fr',
    }
  }

  if (count <= 4) {
    return {
      gridTemplateColumns: '1fr 1fr',
      gridTemplateRows: '1fr 1fr',
    }
  }

  // 5 or 6 planners
  if (r === '1:1') {
    return {
      gridTemplateColumns: '1fr 1fr 1fr',
      gridTemplateRows: '1fr 1fr',
    }
  }
  return {
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: '1fr 1fr 1fr',
  }
})

function cardSpanStyle(idx) {
  // When there are 3 planners in a 2x2 grid, let the first card span full width
  if (props.planners.length === 3 && idx === 0) {
    return { gridColumn: '1 / span 2' }
  }
  return {}
}

function formatSize(planner) {
  return planner.size === '自訂' && planner.customSize
    ? planner.customSize
    : planner.size
}

function isLightHex(hex) {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return true
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6
}

function cardTextColor(hex) {
  return isLightHex(hex) ? '#222222' : '#FFFFFF'
}

function cardMutedColor(hex) {
  return isLightHex(hex) ? 'rgba(34, 34, 34, 0.72)' : 'rgba(255, 255, 255, 0.82)'
}

const gridBackgroundStyle = computed(() => {
  if (props.template !== 'grid') return {}
  const line = theme.value.gridLine
  return {
    backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
    backgroundSize: '18px 18px',
  }
})

function photoBoxStyle(item) {
  if (item.photo) {
    return {
      backgroundImage: `url(${item.photo})`,
      backgroundSize: 'contain',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundColor: item.color,
    }
  }
  return {
    backgroundColor: item.color,
  }
}

function updateScale() {
  if (!wrapperRef.value) return
  const availableWidth = wrapperRef.value.clientWidth
  const maxWidth = 360
  const nextScale = Math.min(1.05, Math.max(0.68, availableWidth / maxWidth))
  previewScale.value = nextScale
}

let resizeObserver = null
onMounted(() => {
  updateScale()
  if (typeof ResizeObserver !== 'undefined' && wrapperRef.value) {
    resizeObserver = new ResizeObserver(updateScale)
    resizeObserver.observe(wrapperRef.value)
  } else {
    window.addEventListener('resize', updateScale)
  }
})

onBeforeUnmount(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
  } else {
    window.removeEventListener('resize', updateScale)
  }
})

defineExpose({
  getCaptureElement: () => captureRef.value,
})
</script>

<template>
  <div ref="wrapperRef" class="w-full flex flex-col items-center">
    <!-- Scaled Preview Frame -->
    <div
      class="relative overflow-hidden rounded-xl shadow-md border border-black/10"
      :style="{
        width: `${ratio.width * previewScale}px`,
        height: `${ratio.height * previewScale}px`,
      }"
    >
      <!-- Actual Fixed-Pixel Capture Target -->
      <div
        ref="captureRef"
        class="origin-top-left select-none flex flex-col box-border"
        :style="{
          width: `${ratio.width}px`,
          height: `${ratio.height}px`,
          transform: `scale(${previewScale})`,
          backgroundColor: theme.bg,
          color: theme.text,
          padding: ratio.id === '1:1' ? '16px 18px 12px' : '22px 20px 14px',
          ...gridBackgroundStyle,
        }"
      >
        <!-- Top Header -->
        <div class="shrink-0">
          <div
            class="flex items-baseline justify-between pb-2"
            :style="{ borderBottom: `1px solid ${theme.border}` }"
          >
            <div class="min-w-0 pr-2">
              <div
                class="text-[9px] tracking-[0.18em] uppercase font-medium"
                :style="{ color: theme.muted }"
              >
                2027 PLANNER STACK
              </div>
              <h2 class="font-serif-tc text-[17px] font-bold leading-tight mt-0.5 truncate">
                {{ displayTitle }}
              </h2>
            </div>
            <div
              class="text-[11px] font-medium shrink-0"
              :style="{ color: theme.muted }"
            >
              {{ planners.length }} 本
            </div>
          </div>

          <p
            v-if="subtitle.trim()"
            class="font-serif-tc text-[11px] mt-1.5 leading-snug truncate"
            :style="{ color: theme.muted }"
          >
            「{{ subtitle.trim() }}」
          </p>
        </div>

        <!-- Middle Photo-Hero Adaptive Grid -->
        <div class="flex-1 min-h-0 py-2.5 flex flex-col">
          <!-- Empty State -->
          <div
            v-if="planners.length === 0"
            class="flex-1 flex items-center justify-center rounded-xl p-6 text-center"
            :style="{ border: `1px dashed ${theme.border}`, color: theme.muted }"
          >
            <p class="text-xs">請在左側新增你的 2027 手帳清單</p>
          </div>

          <!-- Adaptive Grid for 1-6 Planners -->
          <div
            v-else
            class="flex-1 h-full min-h-0 grid gap-2"
            :style="gridLayoutStyle"
          >
            <!-- Style 1: 文青網格風 (Photo Hero + Index Metadata Below) -->
            <template v-if="template === 'grid'">
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                class="min-h-0 h-full overflow-hidden flex flex-col rounded-lg"
                :style="{
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${theme.border}`,
                  ...cardSpanStyle(idx),
                }"
              >
                <!-- Hero Photo / Color Cover -->
                <div
                  class="flex-1 min-h-0 relative flex items-end p-1.5"
                  :style="{
                    ...photoBoxStyle(item),
                    borderBottom: `1px solid ${theme.border}`,
                  }"
                >
                  <span
                    class="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded"
                    :style="{
                      backgroundColor: item.photo ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.78)',
                      color: '#2B2926',
                    }"
                  >
                    0{{ idx + 1 }}
                  </span>
                </div>

                <!-- Details Below -->
                <div
                  :class="isDense ? 'px-2 py-1.5' : 'px-2.5 py-2'"
                  :style="{
                    backgroundColor: item.color,
                    color: cardTextColor(item.color),
                  }"
                >
                  <div class="font-serif-tc text-[11px] font-bold leading-tight truncate">
                    {{ item.name || '未命名手帳' }}
                  </div>
                  <div
                    class="text-[9px] mt-0.5 leading-tight truncate"
                    :style="{ color: cardMutedColor(item.color) }"
                  >
                    {{ formatSize(item) }} · {{ item.format }}
                  </div>
                  <div
                    class="mt-1 text-[9px] font-medium truncate"
                    :style="{ color: cardTextColor(item.color) }"
                  >
                    # {{ item.usage }}
                  </div>
                </div>
              </div>
            </template>

            <!-- Style 2: 卡片 / 拍立得風 (Polaroid Frame + Caption Below) -->
            <template v-else-if="template === 'polaroid'">
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                class="min-h-0 h-full overflow-hidden flex flex-col rounded-xl p-1.5"
                :style="{
                  backgroundColor: item.color,
                  border: '1px solid rgba(0,0,0,0.12)',
                  color: cardTextColor(item.color),
                  ...cardSpanStyle(idx),
                }"
              >
                <!-- Polaroid Inner Photo / Color Block -->
                <div
                  class="flex-1 min-h-0 rounded-lg relative"
                  :style="{
                    ...photoBoxStyle(item),
                    border: '1px solid rgba(0,0,0,0.08)',
                  }"
                >
                  <span
                    class="absolute top-1.5 right-1.5 text-[9px] font-medium px-1.5 py-0.5 rounded"
                    :style="{
                      backgroundColor: 'rgba(255,255,255,0.88)',
                      color: '#222222',
                    }"
                  >
                    {{ formatSize(item) }}
                  </span>
                </div>

                <!-- Polaroid Bottom Chin -->
                <div :class="isDense ? 'pt-1.5 px-1 pb-0.5' : 'pt-2 px-1.5 pb-1'">
                  <div class="font-serif-tc text-[11px] font-bold leading-tight truncate">
                    {{ item.name || '未命名手帳' }}
                  </div>
                  <div class="flex items-center justify-between gap-1 mt-0.5">
                    <span
                      class="text-[9px] truncate"
                      :style="{ color: cardMutedColor(item.color) }"
                    >
                      {{ item.format }}
                    </span>
                    <span
                      class="text-[9px] font-medium shrink-0"
                      :style="{ color: cardTextColor(item.color) }"
                    >
                      {{ item.usage }}
                    </span>
                  </div>
                </div>
              </div>
            </template>

            <!-- Style 3: 極簡清單風 (Clean Gallery Photo + Minimal Info Below) -->
            <template v-else>
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                class="min-h-0 h-full overflow-hidden flex flex-col rounded-md"
                :style="{
                  border: `1px solid ${theme.border}`,
                  ...cardSpanStyle(idx),
                }"
              >
                <!-- Clean Photo / Color Block -->
                <div
                  class="flex-1 min-h-0"
                  :style="photoBoxStyle(item)"
                ></div>

                <!-- Minimal Info Below -->
                <div
                  :class="isDense ? 'px-2 py-1' : 'px-2 py-1.5'"
                  :style="{
                    backgroundColor: item.color,
                    color: cardTextColor(item.color),
                  }"
                >
                  <div class="font-serif-tc text-[11px] font-semibold truncate">
                    {{ item.name || '未命名手帳' }}
                  </div>
                  <div
                    class="text-[9px] mt-0.5 truncate"
                    :style="{ color: cardMutedColor(item.color) }"
                  >
                    {{ formatSize(item) }} · {{ item.format }} · {{ item.usage }}
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- Bottom Watermark -->
        <div
          class="shrink-0 flex items-center justify-between pt-1.5 text-[9px] tracking-wider"
          :style="{
            borderTop: `1px solid ${theme.border}`,
            color: theme.muted,
          }"
        >
          <span>made with stationery-map</span>
          <span>{{ handle.trim() || '2027.01 — 2027.12' }}</span>
        </div>
      </div>
    </div>

    <p class="mt-2 text-xs text-[#7A7267]">
      輸出尺寸：{{ ratio.outputLabel }} ({{ ratio.label }})
    </p>
  </div>
</template>
