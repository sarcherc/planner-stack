<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ASPECT_RATIOS, BG_THEMES } from '../constants/plannerOptions'
import corkBgUrl from '../assets/cork_bg.jpg'

const props = defineProps({
  handle: { type: String, required: true },
  subtitle: { type: String, required: true },
  planners: { type: Array, required: true },
  template: { type: String, required: true },
  bgThemeId: { type: String, required: true },
  aspectRatioId: { type: String, required: true },
  stickerWhiteBorder: { type: Boolean, default: true },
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

const formattedSubtitle = computed(() => {
  const text = props.subtitle.trim()
  if (!text) return ''
  const isEnglishOnly = /^[\x00-\x7F]+$/.test(text)
  return isEnglishOnly ? `"${text}"` : `「${text}」`
})

const isDense = computed(() => props.planners.length >= 5)
const isSquare = computed(() => ratio.value.id === '1:1')

const isCollageHorizontal = computed(() => {
  if (props.template !== 'collage') return false
  const count = props.planners.length
  return count === 1 || count === 3 || (count === 2 && ratio.value.id === '9:16')
})

// Adaptive grid columns & rows so 1-2 planners expand to fill the canvas
const gridLayoutStyle = computed(() => {
  const count = props.planners.length
  const r = ratio.value.id

  if (props.template === 'grid') {
    if (count >= 5 && r !== '9:16') {
      return {
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
      }
    }
    return {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gridTemplateRows: `repeat(${Math.max(1, count)}, minmax(0, 1fr))`,
    }
  }

  if (props.template === 'collage' && count === 3) {
    return {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
    }
  }

  if (count <= 1) {
    return {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gridTemplateRows: 'minmax(0, 1fr)',
    }
  }

  if (count === 2) {
    if (r === '9:16') {
      return {
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
      }
    }
    return {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      gridTemplateRows: 'minmax(0, 1fr)',
    }
  }

  if (count <= 4) {
    return {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
    }
  }

  // 5 or 6 planners
  if (r === '1:1') {
    return {
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
      gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
    }
  }
  return {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
  }
})

function cardSpanStyle(idx) {
  if (props.template === 'grid' || props.template === 'collage') return {}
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

function polaroidInnerBg(hex) {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return hex
  const delta = isLightHex(hex) ? -22 : 24
  const clamp = (n) => Math.max(0, Math.min(255, n))
  const r = clamp(parseInt(clean.slice(0, 2), 16) + delta)
  const g = clamp(parseInt(clean.slice(2, 4), 16) + delta)
  const b = clamp(parseInt(clean.slice(4, 6), 16) + delta)
  return `rgb(${r}, ${g}, ${b})`
}

function polaroidPhotoBoxStyle(item) {
  return {
    backgroundColor: polaroidInnerBg(item.color),
  }
}

const STICKER_ROTATIONS = ['-2.2deg', '1.8deg', '-1.4deg', '2.2deg', '-1.8deg', '1.5deg']

function stickerCardStyle(idx) {
  const angle = STICKER_ROTATIONS[idx % STICKER_ROTATIONS.length]
  return {
    transform: `rotate(${angle})`,
  }
}

function stickerPhotoWrapStyle(item) {
  if (props.stickerWhiteBorder) {
    return {
      backgroundColor: '#FFFFFF',
      padding: '4px',
      borderRadius: '10px',
      border: '1px solid rgba(0, 0, 0, 0.08)',
      boxShadow: '0 6px 14px rgba(34, 34, 34, 0.14)',
    }
  }
  return {
    filter: 'drop-shadow(0 6px 10px rgba(34, 34, 34, 0.18))',
  }
}

function stickerPhotoInnerStyle(item) {
  if (item.photo) {
    return {
      backgroundImage: `url(${item.photo})`,
      backgroundSize: 'contain',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundColor: 'transparent',
    }
  }
  return {
    backgroundColor: item.color,
    borderRadius: '6px',
  }
}

const MEMO_PRESETS = [
  {
    bg: '#FDF9EE',
    line: 'rgba(166, 98, 43, 0.16)',
    memoRot: '-3deg',
    labelRot: '2deg',
  },
  {
    bg: '#F7F1E5',
    line: 'rgba(110, 96, 80, 0.16)',
    memoRot: '2.5deg',
    labelRot: '-2deg',
  },
  {
    bg: '#F2F6FA',
    line: 'rgba(107, 130, 153, 0.18)',
    memoRot: '-2deg',
    labelRot: '2.2deg',
  },
]

function memoPreset(idx) {
  return MEMO_PRESETS[idx % MEMO_PRESETS.length]
}

const PIN_COLORS = ['#B84A39', '#2F5D50', '#C89B3C', '#4A6B82', '#9C5A4C', '#3F5E4D']

function pinColor(idx) {
  return PIN_COLORS[idx % PIN_COLORS.length]
}

const gridBackgroundStyle = computed(() => {
  if (props.template === 'polaroid') {
    return {
      boxShadow: `inset 0 0 0 4px ${theme.value.border}`,
    }
  }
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
        class="origin-top-left select-none flex flex-col box-border relative overflow-hidden"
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
        <!-- Translucent Corkboard Texture Overlay for Polaroid Mode -->
        <div
          v-if="template === 'polaroid'"
          class="absolute inset-0 pointer-events-none"
          :style="{
            backgroundImage: `url(${corkBgUrl})`,
            backgroundRepeat: 'repeat',
            backgroundSize: '220px auto',
            opacity: theme.isDark ? 0.22 : 0.36,
          }"
        ></div>

        <!-- Top Header -->
        <div class="shrink-0 relative z-10">
          <div
            class="flex items-baseline justify-between pb-2"
            :style="{ borderBottom: template === 'grid' ? 'none' : `1px solid ${theme.border}` }"
          >
            <div class="min-w-0 pr-2">
              <div
                class="text-[9px] tracking-[0.18em] uppercase font-medium"
                :style="{ color: theme.muted }"
              >
                2027 PLANNER LINE UP
              </div>
              <h2 class="font-serif-tc text-[17px] font-bold leading-normal mt-0.5 break-words">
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
            v-if="formattedSubtitle"
            class="font-serif-tc text-[11px] mt-1 leading-normal break-words"
            :style="{ color: theme.muted }"
          >
            {{ formattedSubtitle }}
          </p>
        </div>

        <!-- Middle Photo-Hero Adaptive Grid -->
        <div class="flex-1 min-h-0 py-2.5 flex flex-col relative z-10">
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
            <!-- Style 1: Bullet Journal Style: Transparent Card + Cutout Outline + Right Bullet List -->
            <template v-if="template === 'grid'">
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                class="min-h-0 h-full overflow-hidden flex flex-row items-stretch"
                :class="isDense ? 'p-1 gap-2' : 'p-1.5 gap-2.5'"
                :style="{
                  backgroundColor: 'transparent',
                }"
              >
                <!-- Left: Cutout Photo with Theme Color Outline, or Color Block -->
                <div
                  class="h-full shrink-0 flex items-center justify-center"
                  :style="{
                    width: isDense && ratio.id !== '9:16' ? '38%' : '34%',
                  }"
                >
                  <img
                    v-if="item.photo"
                    :src="item.photo"
                    :alt="item.name || '手帳'"
                    data-cutout-outline="grid"
                    :data-outline-color="item.color"
                    class="max-w-full max-h-full w-auto h-auto block"
                    :style="{
                      filter: `drop-shadow(3px 0 0 ${item.color}) drop-shadow(-1.5px 0 0 ${item.color}) drop-shadow(0 1.5px 0 ${item.color}) drop-shadow(0 -1.5px 0 ${item.color})`,
                    }"
                  />
                  <div
                    v-else
                    class="w-full h-full rounded-md"
                    :style="{
                      backgroundColor: item.color,
                      border: `1px solid ${theme.border}`,
                    }"
                  ></div>
                </div>

                <!-- Right: Bullet Journal Entry List -->
                <div class="flex-1 min-w-0 flex flex-col justify-center">
                  <div
                    class="flex items-baseline gap-1.5"
                    :class="isSquare ? '' : 'pb-1'"
                    :style="{ borderBottom: isSquare ? 'none' : `1px dashed ${theme.border}` }"
                  >
                    <span
                      v-if="!isSquare"
                      class="text-[9px] font-mono font-semibold shrink-0"
                      :style="{ color: item.color }"
                    >
                      0{{ idx + 1 }}
                    </span>
                    <span
                      class="font-serif-tc font-bold leading-normal break-words"
                      :class="isDense ? 'text-[11px]' : 'text-[12.5px]'"
                    >
                      {{ item.name || '未命名手帳' }}
                    </span>
                  </div>

                  <div
                    v-if="!isSquare"
                    class="mt-1 space-y-0.5 leading-normal"
                    :class="isDense ? 'text-[9px]' : 'text-[10px]'"
                  >
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="shrink-0 font-bold" :style="{ color: item.color }">•</span>
                      <span class="break-words" :style="{ color: theme.muted }">
                        {{ formatSize(item) }}
                      </span>
                    </div>
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="shrink-0" :style="{ color: item.color }">◦</span>
                      <span class="break-words" :style="{ color: theme.muted }">
                        {{ item.format }}
                      </span>
                    </div>
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="shrink-0 text-[9px]" :style="{ color: item.color }">★</span>
                      <span class="break-words font-medium" :style="{ color: theme.text }">
                        {{ item.usage }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- Style 2: 卡片 / 即影即有風 (Pinewood Board + Pinned Polaroids) -->
            <template v-else-if="template === 'polaroid'">
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                class="min-h-0 h-full pt-2 px-0.5 pb-0.5"
                :style="cardSpanStyle(idx)"
              >
                <div
                  class="relative h-full w-full flex flex-col rounded-xl p-1.5"
                  :style="{
                    backgroundColor: item.color,
                    border: '1px solid rgba(0,0,0,0.14)',
                    boxShadow: '0 6px 14px rgba(45, 28, 12, 0.28)',
                    color: cardTextColor(item.color),
                    ...stickerCardStyle(idx),
                  }"
                >
                  <!-- Pushpin -->
                  <div
                    class="absolute -top-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
                  >
                    <div
                      class="w-3.5 h-3.5 rounded-full relative"
                      :style="{
                        backgroundColor: pinColor(idx),
                        border: '1px solid rgba(0,0,0,0.22)',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.35)',
                      }"
                    >
                      <span
                        class="absolute top-0.5 left-0.5 w-1 h-1 rounded-full"
                        :style="{ backgroundColor: 'rgba(255, 255, 255, 0.75)' }"
                      ></span>
                    </div>
                  </div>

                  <div
                    class="flex-1 min-h-0 rounded-lg relative overflow-hidden flex items-center justify-center p-1.5"
                    :style="{
                      ...polaroidPhotoBoxStyle(item),
                      border: '1px solid rgba(0,0,0,0.08)',
                    }"
                  >
                    <img
                      v-if="item.photo"
                      :src="item.photo"
                      :alt="item.name || '手帳'"
                      data-cutout-outline="polaroid"
                      data-outline-color="#FFFFFF"
                      class="max-w-full max-h-full w-auto h-auto block"
                      :style="{
                        filter: 'drop-shadow(2px 0 0 #FFFFFF) drop-shadow(-2px 0 0 #FFFFFF) drop-shadow(0 2px 0 #FFFFFF) drop-shadow(0 -2px 0 #FFFFFF)',
                      }"
                    />
                    <span
                      v-if="!isSquare"
                      class="polaroid-size-badge absolute top-1.5 right-1.5 z-10 inline-flex items-center justify-center text-[9px] font-medium px-1.5 py-[3px] rounded leading-none"
                      :style="{
                        backgroundColor: 'rgba(255,255,255,0.88)',
                        color: '#222222',
                      }"
                    >
                      <span class="polaroid-size-badge-text">{{ formatSize(item) }}</span>
                    </span>
                  </div>

                  <div :class="isDense ? 'pt-1.5 px-1 pb-0.5 font-handwritten' : 'pt-2 px-1.5 pb-1 font-handwritten'">
                    <div class="text-[13px] font-bold leading-normal break-words">
                      {{ item.name || '未命名手帳' }}
                    </div>
                    <div v-if="!isSquare" class="flex items-baseline justify-between gap-1 mt-0.5">
                      <span
                        class="text-[10.5px] leading-normal font-medium break-words"
                        :style="{ color: cardMutedColor(item.color) }"
                      >
                        {{ item.format }}
                      </span>
                      <span
                        class="text-[10.5px] leading-normal font-medium shrink-0"
                        :style="{ color: cardTextColor(item.color) }"
                      >
                        {{ item.usage }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- Style 3: IG Post風 (Instagram Post Card Frame) -->
            <template v-else-if="template === 'igtag'">
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                class="min-h-0 h-full overflow-hidden flex flex-col rounded-md bg-white text-[#262626]"
                :style="{
                  border: '1px solid rgba(0, 0, 0, 0.12)',
                  boxShadow: '0 3px 10px rgba(0, 0, 0, 0.08)',
                  ...cardSpanStyle(idx),
                }"
              >
                <!-- IG Post Top Bar -->
                <div
                  class="shrink-0 flex items-center justify-between px-2"
                  :class="isDense ? 'py-1' : 'py-1.5'"
                >
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span
                      class="shrink-0 rounded-full"
                      :class="isDense ? 'h-3 w-3' : 'h-3.5 w-3.5'"
                      :style="{
                        backgroundColor: item.color,
                        border: '1px solid rgba(0, 0, 0, 0.1)',
                      }"
                    ></span>
                    <span
                      class="ig-topbar-text font-semibold leading-none break-words text-[#262626]"
                      :class="isDense ? 'text-[8.5px]' : 'text-[9.5px]'"
                    >
                      {{ handle.trim() || 'my.2027.stack' }}
                    </span>
                    <span
                      class="shrink-0 inline-block h-2 w-2 rounded-full bg-[#3897F0]"
                      title="verified"
                    ></span>
                  </div>
                  <span class="flex items-center gap-[2px] shrink-0" aria-hidden="true">
                    <span class="w-[2.5px] h-[2.5px] rounded-full bg-[#262626]"></span>
                    <span class="w-[2.5px] h-[2.5px] rounded-full bg-[#262626]"></span>
                    <span class="w-[2.5px] h-[2.5px] rounded-full bg-[#262626]"></span>
                  </span>
                </div>

                <!-- IG Post Photo Area -->
                <div
                  class="flex-1 min-h-0 w-full overflow-hidden flex items-center justify-center p-1.5"
                  :style="{
                    backgroundColor: item.photo ? '#F4F4F6' : item.color,
                    borderTop: '1px solid rgba(0,0,0,0.06)',
                    borderBottom: '1px solid rgba(0,0,0,0.06)',
                  }"
                >
                  <img
                    v-if="item.photo"
                    :src="item.photo"
                    :alt="item.name || '手帳'"
                    data-cutout-outline="igtag"
                    :data-outline-color="item.color"
                    class="max-w-full max-h-full w-auto h-auto block"
                    :style="{
                      filter: `drop-shadow(1.5px 0 0 ${item.color}) drop-shadow(-1.5px 0 0 ${item.color}) drop-shadow(0 1.5px 0 ${item.color}) drop-shadow(0 -1.5px 0 ${item.color})`,
                    }"
                  />
                </div>

                <!-- IG Action Icons + Caption -->
                <div :class="isDense ? 'px-2 py-1' : 'px-2 py-1.5'">
                  <div class="flex items-center justify-between text-[#262626]">
                    <div class="flex items-center gap-2">
                      <!-- Heart -->
                      <svg data-export-svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                      <!-- Comment -->
                      <svg data-export-svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                      <!-- Share -->
                      <svg data-export-svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    </div>
                    <!-- Bookmark -->
                    <svg data-export-svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>

                  <div
                    class="mt-1 font-bold text-[#262626] leading-normal break-words"
                    :class="isDense ? 'text-[9.5px]' : 'text-[10.5px]'"
                  >
                    {{ item.name || '未命名手帳' }}
                  </div>
                  <div
                    v-if="!isSquare"
                    class="mt-0.5 text-[#737373] leading-normal break-words"
                    :class="isDense ? 'text-[8px]' : 'text-[9px]'"
                  >
                    {{ formatSize(item) }} · {{ item.format }}
                    <span class="text-[#00376B] font-medium"> #{{ item.usage }}</span>
                  </div>
                </div>
              </div>
            </template>

            <!-- Style 4: 拼貼手帳風 (Zig-zag for 3 items, 2x2 / 2x3 Grid for 4+ items) -->
            <template v-else>
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                class="min-w-0 w-full min-h-0 h-full relative flex items-center"
                :class="[
                  isDense ? 'px-1 py-0.5' : 'px-1.5 py-1',
                  isCollageHorizontal
                    ? idx % 2 === 1
                      ? 'flex-row-reverse'
                      : 'flex-row'
                    : 'flex-col justify-between',
                ]"
              >
                <!-- Memo Paper + Cutout Photo -->
                <div
                  class="relative flex items-center justify-center"
                  :class="isCollageHorizontal ? 'h-full shrink-0' : 'w-full flex-1 min-h-0'"
                  :style="isCollageHorizontal ? { width: '58%' } : {}"
                >
                  <!-- Memo Paper Background -->
                  <div
                    class="absolute inset-0.5 rounded-sm"
                    :style="{
                      backgroundColor: memoPreset(idx).bg,
                      backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent 11px, ${memoPreset(idx).line} 11px, ${memoPreset(idx).line} 12px)`,
                      border: '1px solid rgba(0, 0, 0, 0.1)',
                      boxShadow: '0 3px 8px rgba(0, 0, 0, 0.12)',
                      transform: `rotate(${memoPreset(idx).memoRot})`,
                    }"
                  >
                    <!-- Washi Tape Strip -->
                    <div
                      class="mx-auto -mt-1.5 h-2.5 w-8 rounded-[1px]"
                      :style="{
                        backgroundColor: item.color,
                        opacity: 0.7,
                      }"
                    ></div>
                  </div>

                  <!-- Cutout Photo with Outline (or Color Block) -->
                  <img
                    v-if="item.photo"
                    :src="item.photo"
                    :alt="item.name || '手帳'"
                    data-cutout-outline="collage"
                    :data-outline-color="item.color"
                    class="relative z-10 max-w-[92%] max-h-[92%] w-auto h-auto block"
                    :style="{
                      filter: `drop-shadow(1.5px 0 0 ${item.color}) drop-shadow(-1.5px 0 0 ${item.color}) drop-shadow(0 1.5px 0 ${item.color}) drop-shadow(0 -1.5px 0 ${item.color})`,
                    }"
                  />
                  <div
                    v-else
                    class="relative z-10 w-[72%] h-[80%] rounded-md"
                    :style="{
                      backgroundColor: item.color,
                      border: '2px solid #FFFFFF',
                      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.15)',
                    }"
                  ></div>
                </div>

                <!-- Compact Overlapping Label Paper with All Text -->
                <div
                  class="relative z-20 min-w-0 rounded-md bg-[#FFFDF8] p-1"
                  :class="
                    isCollageHorizontal
                      ? idx % 2 === 1
                        ? '-mr-4 flex-1'
                        : '-ml-4 flex-1'
                      : '-mt-3 w-[92%] shrink-0'
                  "
                  :style="{
                    border: '1px solid rgba(0, 0, 0, 0.12)',
                    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.14)',
                    transform: `rotate(${memoPreset(idx).labelRot})`,
                  }"
                >
                  <div
                    class="rounded-[4px] px-1.5 pt-1 pb-1.5 font-handwritten"
                    :style="{ border: `1px dashed ${item.color}` }"
                  >
                    <div class="relative pr-3">
                      <span
                        class="block font-bold text-[#222222] leading-[1.2] break-words"
                        :class="isDense ? 'text-[11px]' : 'text-[12px]'"
                      >
                        {{ item.name || '未命名手帳' }}
                      </span>
                      <span
                        class="absolute top-1.5 right-0 h-1.5 w-1.5 rounded-full"
                        :style="{ backgroundColor: item.color }"
                      ></span>
                    </div>
                    <div
                      v-if="!isSquare"
                      class="mt-[1px] text-[#555555] leading-snug break-words"
                      :class="isDense ? 'text-[8.5px]' : 'text-[9px]'"
                    >
                      {{ formatSize(item) }} · {{ item.format }}
                    </div>
                    <div
                      v-if="!isSquare"
                      class="mt-[1px] font-medium leading-snug break-words"
                      :class="isDense ? 'text-[8.5px]' : 'text-[9px]'"
                      :style="{ color: item.color === '#EFEAE0' ? '#6E380B' : item.color }"
                    >
                      # {{ item.usage }}
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- Bottom Watermark -->
        <div
          class="shrink-0 relative z-10 flex items-center justify-between pt-1.5 text-[9px] tracking-wider"
          :style="{
            borderTop: template === 'grid' ? 'none' : `1px solid ${theme.border}`,
            color: theme.muted,
          }"
        >
          <span>made with stationery-map @s.archer.c</span>
          <span>{{ handle.trim() || '2027.01 — 2027.12' }}</span>
        </div>
      </div>
    </div>

    <p class="mt-2 text-xs text-[#7A7267]">
      輸出尺寸：{{ ratio.outputLabel }} ({{ ratio.label }})
    </p>
  </div>
</template>

<style scoped>
/* 外層容器：透明底、無框，預留底部空間給 IG Tag 氣泡 */
.planner-cutout-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 0;
  padding-bottom: 24px;
  background: transparent;
}

/* 去背手帳圖片：依格子大小等比例縮放，加柔和陰影 + 微旋轉 */
.planner-cutout-img {
  max-width: 90%;
  max-height: 100%;
  width: auto;
  height: auto;
  display: block;
  transform: rotate(-2deg);
  filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.18));
}

/* Instagram 風格浮動 Tag：置中貼於手帳正下方，僅箭嘴微指本簿 */
.ig-tag {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  max-width: 142px;
  background: rgba(24, 24, 24, 0.85);
  color: #ffffff;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 10px;
  line-height: 1.25;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
  white-space: nowrap;
  z-index: 2;
}

/* 氣泡頂部小箭嘴（置中指向本簿） */
.ig-tag::before {
  content: '';
  position: absolute;
  top: -5px;
  left: 50%;
  margin-left: -5px;
  border-width: 0 5px 5px 5px;
  border-style: solid;
  border-color: transparent transparent rgba(24, 24, 24, 0.85) transparent;
}

.ig-tag-title {
  font-weight: 600;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ig-tag-sub {
  display: block;
  font-size: 8.5px;
  opacity: 0.82;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
