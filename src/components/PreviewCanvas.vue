<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ASPECT_RATIOS, BG_THEMES } from '../constants/plannerOptions'
import corkBgUrl from '../assets/cork_bg.jpg'
import igDesk1Url from '../assets/ig_desk_1.jpg'
import igDesk2Url from '../assets/ig_desk_2.jpg'
import igDesk3Url from '../assets/ig_desk_3.jpg'
import igDesk4Url from '../assets/ig_desk_4.jpg'
import igDesk5Url from '../assets/ig_desk_5.jpg'
import igDesk6Url from '../assets/ig_desk_6.jpg'
import collageFrame1Url from '../assets/collage_frame_1.png'
import collageFrame2Url from '../assets/collage_frame_2.png'
import collageFrame3Url from '../assets/collage_frame_3.png'
import collageFrame4Url from '../assets/collage_frame_4.png'
import collageFrame5Url from '../assets/collage_frame_5.png'
import collageFrame6Url from '../assets/collage_frame_6.png'

const IG_DESK_BACKGROUNDS = [
  { url: igDesk1Url, pos: 'center bottom' },
  { url: igDesk2Url, pos: 'center top' },
  { url: igDesk3Url, pos: 'center top' },
  { url: igDesk4Url, pos: 'center bottom' },
  { url: igDesk5Url, pos: 'center bottom' },
  { url: igDesk6Url, pos: 'center top' },
]

function igDeskBg(idx) {
  return IG_DESK_BACKGROUNDS[idx % IG_DESK_BACKGROUNDS.length]
}

const COLLAGE_FRAMES = [
  collageFrame1Url,
  collageFrame2Url,
  collageFrame3Url,
  collageFrame4Url,
  collageFrame5Url,
  collageFrame6Url,
]

function collageFrame(idx) {
  return COLLAGE_FRAMES[idx % COLLAGE_FRAMES.length]
}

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

const isPolaroidCompact = computed(() => {
  const count = props.planners.length
  const r = ratio.value.id
  return (count >= 5 && r !== '9:16') || (count === 3 && r === '1:1')
})

const isIgCompact = computed(() => {
  const count = props.planners.length
  const r = ratio.value.id
  if (props.template !== 'igtag') return false
  if (r === '1:1') return count === 3 || count >= 5
  return r === '4:5' && count >= 5
})

const isIgFlexUniform = computed(() => {
  if (props.template !== 'igtag') return false
  const count = props.planners.length
  const r = ratio.value.id
  return ((r === '1:1' || r === '4:5') && count === 5) || (r === '9:16' && count === 3)
})

const igUniformSlotStyle = computed(() => {
  const count = props.planners.length
  const r = ratio.value.id
  if (r === '9:16' && count === 3) {
    return { width: '49.5%', height: '49.5%' }
  }
  // 5 planners in 1:1 & 4:5: 上3下2 uniform centered
  return { width: '33.2%', height: '49.5%' }
})

function isIgHeroCard(idx) {
  if (props.template !== 'igtag' || idx !== 0 || ratio.value.id !== '4:5') return false
  return props.planners.length === 3
}

function isIgShortCard(idx) {
  if (props.template !== 'igtag') return false
  const count = props.planners.length
  const r = ratio.value.id
  if (r === '1:1') return count >= 4
  return r === '4:5' && count >= 3 && !isIgHeroCard(idx)
}

function showIgMeta() {
  if (ratio.value.id !== '1:1') return true
  return props.planners.length <= 3
}

const polaroidSlotStyle = computed(() => {
  const count = props.planners.length
  const r = ratio.value.id

  if (count <= 1) {
    if (r === '9:16') return { width: '78%', height: '68%' }
    if (r === '4:5') return { width: '68%', height: '90%' }
    return { width: '56%', height: '96%' }
  }

  if (count === 2) {
    if (r === '9:16') return { width: '66%', height: '49%' }
    if (r === '4:5') return { width: '49.5%', height: '78%' }
    return { width: '49.5%', height: '94%' }
  }

  if (count === 3) {
    if (r === '9:16') return { width: '49.5%', height: '48%' }
    if (r === '4:5') return { width: '47%', height: '49.5%' }
    return { width: '33.2%', height: '78%' }
  }

  if (count === 4) {
    if (r === '9:16') return { width: '49.5%', height: '49%' }
    if (r === '4:5') return { width: '47%', height: '49.5%' }
    return { width: '46%', height: '49.5%' }
  }

  if (r === '9:16') return { width: '49.5%', height: '33%' }
  return { width: '33.2%', height: '49.5%' }
})

function polaroidPinStyle(idx) {
  const angle = STICKER_ROTATIONS[idx % STICKER_ROTATIONS.length]
  const count = props.planners.length
  const r = ratio.value.id
  let tx = 0
  let ty = 0

  if (count === 2 && r === '9:16') {
    tx = idx === 0 ? -12 : 12
  } else if (count === 3 && r === '1:1') {
    ty = idx === 1 ? 5 : -4
  } else if (count === 3) {
    const offsets = [
      [-2, -3],
      [2, 4],
      [0, -2],
    ]
    ;[tx, ty] = offsets[idx % 3]
  } else if (count >= 4) {
    const yPattern = [-2, 3, 2, -2, -1, 2]
    ty = yPattern[idx % yPattern.length]
  }

  return {
    transform: `translate(${tx}px, ${ty}px) rotate(${angle})`,
  }
}

const isCollageThreeVertical = computed(
  () =>
    props.template === 'collage' &&
    props.planners.length === 3 &&
    ratio.value.id === '9:16'
)

const collageThreeFrameDims = computed(() => {
  const chromeH = formattedSubtitle.value ? 114 : 92
  const innerH = Math.max(440, ratio.value.height - 36 - chromeH)
  const height = Math.min(212, Math.round(innerH * 0.425))
  const width = Math.round(height * 0.89)
  return { width, height }
})

const COLLAGE_THREE_SLOTS = [
  {
    frame: { left: '-4px', top: '0%', zIndex: 10 },
    label: { right: '0px', top: '6%', width: '154px', zIndex: 25 },
  },
  {
    frame: { right: '-4px', top: '27%', zIndex: 12 },
    label: { left: '0px', top: '46%', width: '156px', zIndex: 26 },
  },
  {
    frame: { left: '14px', bottom: '0%', zIndex: 14 },
    label: { right: '0px', bottom: '12%', width: '144px', zIndex: 27 },
  },
]

function collageThreeSlot(idx) {
  return COLLAGE_THREE_SLOTS[idx % COLLAGE_THREE_SLOTS.length]
}

function isCollageItemHorizontal(idx) {
  if (props.template !== 'collage') return false
  const count = props.planners.length
  const r = ratio.value.id
  if (count === 1) return r === '1:1'
  if (count === 2) return r === '9:16'
  return false
}

function collageFramePx(idx) {
  const count = Math.max(1, props.planners.length)
  const r = ratio.value.id
  const innerW = r === '1:1' ? 324 : 320
  const padV = r === '1:1' ? 28 : 36
  const chromeH = formattedSubtitle.value ? 114 : 92
  const innerH = Math.max(140, ratio.value.height - padV - chromeH)
  const gap = 8

  let cols = 2
  let rows = 2
  if (count === 1) {
    cols = 1
    rows = 1
  } else if (count === 2) {
    cols = r === '9:16' ? 1 : 2
    rows = r === '9:16' ? 2 : 1
  } else if (count === 3) {
    cols = r === '9:16' ? 1 : 2
    rows = r === '9:16' ? 3 : 2
  } else if (count <= 4) {
    cols = 2
    rows = 2
  } else {
    cols = r === '1:1' ? 3 : 2
    rows = r === '1:1' ? 2 : 3
  }

  const spansFullRow = cols === 1 || (count === 3 && r !== '9:16' && idx === 0)
  const cellW = spansFullRow ? innerW : (innerW - gap * (cols - 1)) / cols
  const cellH = (innerH - gap * (rows - 1)) / rows

  if (isCollageItemHorizontal(idx)) {
    return Math.floor(Math.min(cellH * 0.96, cellW * 0.68))
  }
  return Math.floor(Math.min(cellW, cellH) * 0.96)
}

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

  if (props.template === 'collage' && count === 3 && r === '9:16') {
    return {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
    }
  }

  if (props.template === 'igtag') {
    if (count <= 1) {
      return {
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: 'minmax(0, 1fr)',
      }
    }
    if (count === 2) {
      return r === '9:16'
        ? {
            gridTemplateColumns: 'minmax(0, 1fr)',
            gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
          }
        : {
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gridTemplateRows: 'minmax(0, 1fr)',
          }
    }
    if (count === 3 && r === '1:1') {
      return {
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gridTemplateRows: 'minmax(0, 1fr)',
      }
    }
    if (count <= 4) {
      return {
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
      }
    }
    if (r === '9:16') {
      return {
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
      }
    }
    return {
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
      gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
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
  if (props.template === 'grid') return {}
  if (props.template === 'igtag') {
    // 4:5 Bento Option B for 3 planners: left column hero spans 2 rows
    if (ratio.value.id === '4:5' && props.planners.length === 3 && idx === 0) {
      return { gridColumn: '1 / 2', gridRow: '1 / span 2' }
    }
    return {}
  }
  if (props.template === 'collage' && ratio.value.id === '9:16') return {}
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
    // Frame 1: Daisy & Pink Gingham
    memoRot: '-1.8deg',
    labelRot: '1.6deg',
    backingBg: '#DEC6A2',
    backingRot: '-2.6deg',
    paperBg: '#FDF9F1',
    paperPattern: 'none',
    innerBorder: '1px dashed rgba(166, 124, 82, 0.55)',
    tapeStyle: {
      backgroundColor: '#F5BEC3',
      backgroundImage:
        'repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0 4px, transparent 4px 8px), repeating-linear-gradient(0deg, rgba(255,255,255,0.55) 0 4px, transparent 4px 8px)',
    },
    tapeRot: '-4deg',
    accent: '#8E6B47',
  },
  {
    // Frame 2: Blue Botanical Watercolor
    memoRot: '1.5deg',
    labelRot: '-1.5deg',
    backingBg: '#B8CDE0',
    backingRot: '2.4deg',
    paperBg: '#FAF8F3',
    paperPattern: 'none',
    innerBorder: '1px solid rgba(122, 154, 182, 0.5)',
    tapeStyle: {
      backgroundColor: 'rgba(147, 181, 209, 0.65)',
    },
    tapeRot: '3deg',
    accent: '#4F7396',
  },
  {
    // Frame 3: Kraft Journal & Mustard Chevron
    memoRot: '-1.4deg',
    labelRot: '1.8deg',
    backingBg: '#CFAF87',
    backingRot: '-2.2deg',
    paperBg: '#FCF9F2',
    paperPattern:
      'linear-gradient(to right, rgba(166, 134, 92, 0.13) 1px, transparent 1px), linear-gradient(to bottom, rgba(166, 134, 92, 0.13) 1px, transparent 1px)',
    innerBorder: '1px solid rgba(168, 135, 86, 0.45)',
    tapeStyle: {
      backgroundColor: '#E8D5A3',
      backgroundImage:
        'repeating-linear-gradient(135deg, rgba(196, 154, 62, 0.65) 0 3px, transparent 3px 6px)',
    },
    tapeRot: '-2deg',
    accent: '#7D6A3B',
  },
  {
    // Frame 4: Vintage Sheet Music & Lavender
    memoRot: '1.6deg',
    labelRot: '-1.8deg',
    backingBg: '#D8C7AE',
    backingRot: '2.2deg',
    paperBg: '#F9F4E8',
    paperPattern: 'none',
    innerBorder: '1px dotted rgba(138, 118, 94, 0.7)',
    tapeStyle: {
      backgroundColor: '#C5D2BF',
      backgroundImage:
        'repeating-linear-gradient(90deg, rgba(122, 145, 115, 0.45) 0 2.5px, transparent 2.5px 5px)',
    },
    tapeRot: '4deg',
    accent: '#6F6254',
  },
  {
    // Frame 5: Sakura Pink Lace & Ticket
    memoRot: '-1.6deg',
    labelRot: '1.4deg',
    backingBg: '#E7C1C1',
    backingRot: '-2.4deg',
    paperBg: '#FFF8F6',
    paperPattern: 'none',
    innerBorder: '1px dashed rgba(196, 136, 140, 0.6)',
    tapeStyle: {
      backgroundColor: '#EED0CE',
      backgroundImage:
        'radial-gradient(rgba(255, 255, 255, 0.78) 1.2px, transparent 1.2px)',
      backgroundSize: '6px 6px',
    },
    tapeRot: '-3deg',
    accent: '#A15E66',
  },
  {
    // Frame 6: Forest Sage & Linen
    memoRot: '1.3deg',
    labelRot: '-1.4deg',
    backingBg: '#BFC9B6',
    backingRot: '2.3deg',
    paperBg: '#F8F6EF',
    paperPattern:
      'linear-gradient(to right, rgba(114, 132, 106, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(114, 132, 106, 0.12) 1px, transparent 1px)',
    innerBorder: '1px dashed rgba(110, 128, 102, 0.55)',
    tapeStyle: {
      backgroundColor: 'rgba(198, 126, 98, 0.72)',
    },
    tapeRot: '3deg',
    accent: '#54684D',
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

          <!-- Adaptive Grid for 1-6 Planners (or Staggered Collage / Pinboard Polaroid / Uniform IG) -->
          <div
            v-else
            class="flex-1 h-full min-h-0"
            :class="
              isCollageThreeVertical
                ? 'relative'
                : template === 'polaroid' || isIgFlexUniform
                  ? 'flex flex-wrap justify-center content-center'
                  : 'grid gap-2'
            "
            :style="
              isCollageThreeVertical || template === 'polaroid' || isIgFlexUniform
                ? {}
                : gridLayoutStyle
            "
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
                    :class="isSquare ? 'pb-0.5' : 'pb-1'"
                    :style="{ borderBottom: `1px dashed ${theme.border}` }"
                  >
                    <span
                      v-if="!isSquare"
                      class="text-[9px] font-mono font-semibold shrink-0"
                      :style="{ color: item.color }"
                    >
                      0{{ idx + 1 }}
                    </span>
                    <span
                      class="font-serif-tc font-bold break-words"
                      :class="
                        isSquare
                          ? isDense
                            ? 'text-[9.5px] leading-tight'
                            : 'text-[11px] leading-snug'
                          : isDense
                            ? 'text-[11px] leading-normal'
                            : 'text-[12.5px] leading-normal'
                      "
                    >
                      {{ item.name || '未命名手帳' }}
                    </span>
                  </div>

                  <!-- 1:1 Compact List Metadata (all 3 details on line 2) -->
                  <div
                    v-if="isSquare"
                    class="mt-0.5 break-words"
                    :class="isDense ? 'text-[7.5px] leading-tight' : 'text-[8.5px] leading-snug'"
                    :style="{ color: theme.muted }"
                  >
                    {{ formatSize(item) }} · {{ item.format }} ·
                    <span class="font-medium" :style="{ color: theme.text }">{{ item.usage }}</span>
                  </div>

                  <div
                    v-else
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

            <!-- Style 2: 卡片 / 即影即有風 (Pinewood Board + Uniform Pinned Polaroids) -->
            <template v-else-if="template === 'polaroid'">
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                class="min-h-0 box-border pt-2.5 px-1 pb-1"
                :style="polaroidSlotStyle"
              >
                <div
                  class="relative h-full w-full flex flex-col rounded-xl p-1.5"
                  :style="{
                    backgroundColor: item.color,
                    border: '1px solid rgba(0,0,0,0.14)',
                    boxShadow: '0 6px 14px rgba(45, 28, 12, 0.28)',
                    color: cardTextColor(item.color),
                    ...polaroidPinStyle(idx),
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
                      v-if="!isSquare || planners.length <= 3"
                      class="polaroid-size-badge absolute top-1.5 right-1.5 z-10 inline-flex items-center justify-center font-medium px-1.5 py-[3px] rounded leading-none"
                      :class="isPolaroidCompact ? 'text-[7.5px]' : 'text-[9px]'"
                      :style="{
                        backgroundColor: 'rgba(255,255,255,0.88)',
                        color: '#222222',
                      }"
                    >
                      <span class="polaroid-size-badge-text">{{ formatSize(item) }}</span>
                    </span>
                  </div>

                  <div
                    :class="
                      isPolaroidCompact || isDense
                        ? 'pt-1 px-1 pb-0.5 font-handwritten'
                        : 'pt-2 px-1.5 pb-1 font-handwritten'
                    "
                  >
                    <div
                      class="font-bold leading-normal break-words"
                      :class="isPolaroidCompact ? 'text-[10.5px]' : 'text-[13px]'"
                    >
                      {{ item.name || '未命名手帳' }}
                    </div>
                    <div
                      v-if="!isSquare || planners.length <= 3"
                      class="flex items-baseline justify-between gap-1 mt-0.5"
                    >
                      <span
                        class="leading-normal font-medium break-words"
                        :class="isPolaroidCompact ? 'text-[8.5px]' : 'text-[10.5px]'"
                        :style="{ color: cardMutedColor(item.color) }"
                      >
                        {{ item.format }}
                      </span>
                      <span
                        class="leading-normal font-medium shrink-0"
                        :class="isPolaroidCompact ? 'text-[8.5px]' : 'text-[10.5px]'"
                        :style="{ color: cardTextColor(item.color) }"
                      >
                        {{ item.usage }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- Style 3: IG Post風 (4:5 Bento / 1:1 & 9:16 Uniform Centered Grid) -->
            <template v-else-if="template === 'igtag'">
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                :class="isIgFlexUniform ? 'min-h-0 box-border p-1' : 'min-h-0 h-full'"
                :style="isIgFlexUniform ? igUniformSlotStyle : cardSpanStyle(idx)"
              >
                <div
                  class="min-h-0 h-full w-full overflow-hidden flex flex-col rounded-md bg-white text-[#262626]"
                  :style="{
                    border: '1px solid rgba(0, 0, 0, 0.12)',
                    boxShadow: '0 3px 10px rgba(0, 0, 0, 0.08)',
                  }"
                >
                <!-- IG Post Top Bar -->
                <div
                  class="shrink-0 flex items-center justify-between gap-1"
                  :class="
                    isIgCompact
                      ? 'px-1.5 py-1'
                      : isDense || isIgShortCard(idx)
                        ? 'px-2 py-1'
                        : 'px-2 py-1.5'
                  "
                >
                  <div class="flex items-center min-w-0" :class="isIgCompact ? 'gap-1' : 'gap-1.5'">
                    <span
                      class="shrink-0 rounded-full"
                      :class="
                        isIgCompact
                          ? 'h-2.5 w-2.5'
                          : isDense || isIgShortCard(idx)
                            ? 'h-3 w-3'
                            : 'h-3.5 w-3.5'
                      "
                      :style="{
                        backgroundColor: item.color,
                        border: '1px solid rgba(0, 0, 0, 0.1)',
                      }"
                    ></span>
                    <span
                      class="ig-topbar-text font-semibold leading-none text-[#262626]"
                      :class="
                        isIgCompact
                          ? 'text-[7.5px] truncate'
                          : isDense || isIgShortCard(idx)
                            ? 'text-[8.5px] truncate'
                            : 'text-[9.5px] break-words'
                      "
                    >
                      {{ handle.trim() || 'my.2027.stack' }}
                    </span>
                    <span
                      class="shrink-0 inline-block rounded-full bg-[#3897F0]"
                      :class="isIgCompact ? 'h-1.5 w-1.5' : 'h-2 w-2'"
                      title="verified"
                    ></span>
                  </div>
                  <span class="flex items-center gap-[2px] shrink-0" aria-hidden="true">
                    <span
                      class="rounded-full bg-[#262626]"
                      :class="isIgCompact ? 'w-[2px] h-[2px]' : 'w-[2.5px] h-[2.5px]'"
                    ></span>
                    <span
                      class="rounded-full bg-[#262626]"
                      :class="isIgCompact ? 'w-[2px] h-[2px]' : 'w-[2.5px] h-[2.5px]'"
                    ></span>
                    <span
                      class="rounded-full bg-[#262626]"
                      :class="isIgCompact ? 'w-[2px] h-[2px]' : 'w-[2.5px] h-[2.5px]'"
                    ></span>
                  </span>
                </div>

                <!-- IG Post Photo Area -->
                <div
                  class="relative flex-1 min-h-0 w-full overflow-hidden flex items-center justify-center p-1.5"
                  :style="{
                    backgroundColor: '#FFFFFF',
                    borderTop: '1px solid rgba(0,0,0,0.06)',
                    borderBottom: '1px solid rgba(0,0,0,0.06)',
                  }"
                >
                  <!-- Faded Desk Flat-Lay Background (unique per planner slot) -->
                  <div
                    class="absolute inset-0 pointer-events-none"
                    :style="{
                      backgroundImage: `url(${igDeskBg(idx).url})`,
                      backgroundSize: 'cover',
                      backgroundPosition: igDeskBg(idx).pos,
                      backgroundRepeat: 'no-repeat',
                      opacity: 0.52,
                    }"
                  ></div>
                  <img
                    v-if="item.photo"
                    :src="item.photo"
                    :alt="item.name || '手帳'"
                    data-cutout-outline="igtag"
                    :data-outline-color="item.color"
                    class="relative z-10 max-w-full max-h-full w-auto h-auto block"
                    :style="{
                      filter: `drop-shadow(1.5px 0 0 ${item.color}) drop-shadow(-1.5px 0 0 ${item.color}) drop-shadow(0 1.5px 0 ${item.color}) drop-shadow(0 -1.5px 0 ${item.color})`,
                    }"
                  />
                  <div
                    v-else
                    class="relative z-10 w-[56%] h-[76%] rounded-md"
                    :style="{
                      backgroundColor: item.color,
                      border: '2px solid #FFFFFF',
                      boxShadow: '0 3px 10px rgba(0, 0, 0, 0.14)',
                    }"
                  ></div>
                </div>

                <!-- IG Action Icons + Caption -->
                <div
                  :class="
                    isIgCompact
                      ? 'px-1.5 py-1'
                      : isDense || isIgShortCard(idx)
                        ? 'px-2 py-1'
                        : 'px-2 py-1.5'
                  "
                >
                  <div class="flex items-center justify-between text-[#262626]">
                    <div class="flex items-center" :class="isIgCompact ? 'gap-1.5' : 'gap-2'">
                      <!-- Heart -->
                      <svg data-export-svg :class="isIgCompact ? 'w-2.5 h-2.5' : 'w-3 h-3'" viewBox="0 0 24 24" fill="none" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                      <!-- Comment -->
                      <svg data-export-svg :class="isIgCompact ? 'w-2.5 h-2.5' : 'w-3 h-3'" viewBox="0 0 24 24" fill="none" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                      <!-- Share -->
                      <svg data-export-svg :class="isIgCompact ? 'w-2.5 h-2.5' : 'w-3 h-3'" viewBox="0 0 24 24" fill="none" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    </div>
                    <!-- Bookmark -->
                    <svg data-export-svg :class="isIgCompact ? 'w-2.5 h-2.5' : 'w-3 h-3'" viewBox="0 0 24 24" fill="none" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>

                  <div
                    class="mt-0.5 font-bold text-[#262626] leading-snug break-words"
                    :class="
                      isIgCompact
                        ? 'text-[9px]'
                        : isDense || isIgShortCard(idx)
                          ? 'text-[9.5px]'
                          : 'text-[10.5px]'
                    "
                  >
                    {{ item.name || '未命名手帳' }}
                  </div>
                  <div
                    v-if="showIgMeta()"
                    class="mt-0.5 text-[#737373] break-words"
                    :class="
                      isIgCompact
                        ? 'text-[7.5px] leading-tight'
                        : isDense || isIgShortCard(idx)
                          ? 'text-[8px] leading-snug'
                          : 'text-[9px] leading-normal'
                    "
                  >
                    {{ formatSize(item) }} · {{ item.format }}
                    <span
                      class="text-[#00376B] font-medium"
                      :class="isIgCompact ? 'block' : ''"
                    >
                      #{{ item.usage }}
                    </span>
                  </div>
                </div>
                </div>
              </div>
            </template>

            <!-- Style 4A: 拼貼手帳風 3 本直式交錯拼貼版面 (9:16) -->
            <template v-else-if="isCollageThreeVertical">
              <template v-for="(item, idx) in planners" :key="item.id">
                <!-- Taller Staggered Scrapbook Collage Frame + Full Planner Photo -->
                <div
                  class="absolute flex items-center justify-center"
                  :style="{
                    ...collageThreeSlot(idx).frame,
                    width: `${collageThreeFrameDims.width}px`,
                    height: `${collageThreeFrameDims.height}px`,
                    transform: `rotate(${memoPreset(idx).memoRot})`,
                  }"
                >
                  <img
                    :src="collageFrame(idx)"
                    alt=""
                    aria-hidden="true"
                    class="w-full h-full block pointer-events-none"
                  />

                  <!-- Inner Blank Paper Safe Zone (uses full vertical height of the blank card) -->
                  <div
                    class="absolute z-10 flex items-center justify-center"
                    style="top: 13%; right: 15%; bottom: 14%; left: 15%;"
                  >
                    <img
                      v-if="item.photo"
                      :src="item.photo"
                      :alt="item.name || '手帳'"
                      data-cutout-outline="collage"
                      :data-outline-color="item.color"
                      class="max-w-full max-h-full w-auto h-auto block"
                      :style="{
                        filter: `drop-shadow(1.5px 0 0 ${item.color}) drop-shadow(-1.5px 0 0 ${item.color}) drop-shadow(0 1.5px 0 ${item.color}) drop-shadow(0 -1.5px 0 ${item.color})`,
                      }"
                    />
                    <div
                      v-else
                      class="w-[66%] h-[84%] rounded-md"
                      :style="{
                        backgroundColor: item.color,
                        border: '2px solid #FFFFFF',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
                      }"
                    ></div>
                  </div>
                </div>

                <!-- Scrapbook-Matched Overlapping Label Positioned in Open Diagonal Space -->
                <div
                  class="absolute"
                  :style="collageThreeSlot(idx).label"
                >
                  <div
                    class="relative w-full"
                    :style="{
                      transform: `rotate(${memoPreset(idx).labelRot})`,
                    }"
                  >
                    <!-- Peeking Kraft / Tinted Under-Paper Scrap -->
                    <div
                      class="absolute inset-0 rounded-[3px]"
                      :style="{
                        backgroundColor: memoPreset(idx).backingBg,
                        transform: `translate(2px, 2px) rotate(${memoPreset(idx).backingRot})`,
                        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.14)',
                      }"
                    ></div>

                    <!-- Mini Patterned Washi Tape Holding the Label -->
                    <div
                      class="absolute -top-1.5 left-1/2 -ml-4 z-20 h-2.5 w-8 rounded-[1px]"
                      :style="{
                        ...memoPreset(idx).tapeStyle,
                        transform: `rotate(${memoPreset(idx).tapeRot})`,
                        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
                      }"
                    ></div>

                    <!-- Main Scrapbook Paper Note Slip -->
                    <div
                      class="relative z-10 rounded-[3px] p-[3px]"
                      :style="{
                        backgroundColor: memoPreset(idx).paperBg,
                        backgroundImage: memoPreset(idx).paperPattern,
                        backgroundSize: '8px 8px',
                        border: '1px solid rgba(90, 74, 56, 0.18)',
                        boxShadow: '0 3px 8px rgba(40, 30, 20, 0.14)',
                      }"
                    >
                      <div
                        class="rounded-[2px] font-handwritten px-2 py-1"
                        :style="{ border: memoPreset(idx).innerBorder }"
                      >
                        <div class="relative pr-2.5">
                          <span class="block font-bold text-[#2E2620] text-[11px] leading-[1.15] break-words">
                            {{ item.name || '未命名手帳' }}
                          </span>
                          <span
                            class="absolute top-1 right-0 h-1.5 w-1.5 rounded-full"
                            :style="{ backgroundColor: item.color }"
                          ></span>
                        </div>
                        <div class="mt-[1px] text-[#5C5349] text-[8.5px] leading-tight break-words">
                          {{ formatSize(item) }} · {{ item.format }}
                          <span
                            class="font-medium ml-0.5"
                            :style="{ color: memoPreset(idx).accent }"
                          >
                            #{{ item.usage }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </template>
            </template>

            <!-- Style 4B: 拼貼手帳風 (Large Layered Scrapbook Frames + Matching Overlapping Labels) -->
            <template v-else>
              <div
                v-for="(item, idx) in planners"
                :key="item.id"
                class="min-w-0 w-full min-h-0 h-full relative flex items-center justify-center"
                :class="[
                  isCollageItemHorizontal(idx)
                    ? idx % 2 === 1
                      ? 'flex-row-reverse px-0.5'
                      : 'flex-row px-0.5'
                    : '',
                ]"
                :style="cardSpanStyle(idx)"
              >
                <!-- Large Square Scrapbook Collage Frame + Centered Full Planner Photo -->
                <div
                  class="relative shrink-0 flex items-center justify-center"
                  :style="{
                    width: `${collageFramePx(idx)}px`,
                    height: `${collageFramePx(idx)}px`,
                    transform: `rotate(${memoPreset(idx).memoRot})`,
                  }"
                >
                  <img
                    :src="collageFrame(idx)"
                    alt=""
                    aria-hidden="true"
                    class="w-full h-full block pointer-events-none"
                  />

                  <!-- Inner Blank Paper Safe Zone so Full Planner Fits Cleanly Inside -->
                  <div
                    class="absolute z-10 flex items-center justify-center"
                    style="top: 16%; right: 17%; bottom: 20%; left: 17%;"
                  >
                    <img
                      v-if="item.photo"
                      :src="item.photo"
                      :alt="item.name || '手帳'"
                      data-cutout-outline="collage"
                      :data-outline-color="item.color"
                      class="max-w-full max-h-full w-auto h-auto block"
                      :style="{
                        filter: `drop-shadow(1.5px 0 0 ${item.color}) drop-shadow(-1.5px 0 0 ${item.color}) drop-shadow(0 1.5px 0 ${item.color}) drop-shadow(0 -1.5px 0 ${item.color})`,
                      }"
                    />
                    <div
                      v-else
                      class="w-[64%] h-[82%] rounded-md"
                      :style="{
                        backgroundColor: item.color,
                        border: '2px solid #FFFFFF',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
                      }"
                    ></div>
                  </div>
                </div>

                <!-- Scrapbook-Matched Overlapping Label (with Under-Scrap Paper & Mini Washi Tape) -->
                <div
                  :class="
                    isCollageItemHorizontal(idx)
                      ? [
                          'relative z-20 flex-1 min-w-0 self-end mb-2',
                          idx % 2 === 1 ? '-mr-6' : '-ml-6',
                        ]
                      : 'absolute inset-x-0 bottom-0 z-20 flex justify-center pointer-events-none'
                  "
                >
                  <div
                    class="relative pointer-events-auto"
                    :class="isCollageItemHorizontal(idx) ? 'w-full' : isDense ? 'w-[92%]' : 'w-[86%]'"
                    :style="{
                      ...(isCollageItemHorizontal(idx)
                        ? {}
                        : { maxWidth: `${Math.max(122, Math.round(collageFramePx(idx) * 1.15))}px` }),
                      transform: `rotate(${memoPreset(idx).labelRot})`,
                    }"
                  >
                    <!-- Peeking Kraft / Tinted Under-Paper Scrap -->
                    <div
                      class="absolute inset-0 rounded-[3px]"
                      :style="{
                        backgroundColor: memoPreset(idx).backingBg,
                        transform: `translate(2px, 2px) rotate(${memoPreset(idx).backingRot})`,
                        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.14)',
                      }"
                    ></div>

                    <!-- Mini Patterned Washi Tape Holding the Label -->
                    <div
                      class="absolute -top-1.5 left-1/2 -ml-4 z-20 h-2.5 w-8 rounded-[1px]"
                      :style="{
                        ...memoPreset(idx).tapeStyle,
                        transform: `rotate(${memoPreset(idx).tapeRot})`,
                        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
                      }"
                    ></div>

                    <!-- Main Scrapbook Paper Note Slip -->
                    <div
                      class="relative z-10 rounded-[3px] p-[3px]"
                      :style="{
                        backgroundColor: memoPreset(idx).paperBg,
                        backgroundImage: memoPreset(idx).paperPattern,
                        backgroundSize: '8px 8px',
                        border: '1px solid rgba(90, 74, 56, 0.18)',
                        boxShadow: '0 3px 8px rgba(40, 30, 20, 0.14)',
                      }"
                    >
                      <div
                        class="rounded-[2px] font-handwritten"
                        :class="isDense || isSquare ? 'px-1.5 py-0.5' : 'px-2 py-1'"
                        :style="{ border: memoPreset(idx).innerBorder }"
                      >
                        <div class="relative pr-2.5">
                          <span
                            class="block font-bold text-[#2E2620] leading-[1.15] break-words"
                            :class="isDense || isSquare ? 'text-[9.5px]' : 'text-[11px]'"
                          >
                            {{ item.name || '未命名手帳' }}
                          </span>
                          <span
                            class="absolute top-1 right-0 h-1.5 w-1.5 rounded-full"
                            :style="{ backgroundColor: item.color }"
                          ></span>
                        </div>
                        <div
                          v-if="!isSquare"
                          class="mt-[1px] text-[#5C5349] leading-tight break-words"
                          :class="isDense ? 'text-[7.5px]' : 'text-[8.5px]'"
                        >
                          {{ formatSize(item) }} · {{ item.format }}
                          <span
                            class="font-medium ml-0.5"
                            :style="{ color: memoPreset(idx).accent }"
                          >
                            #{{ item.usage }}
                          </span>
                        </div>
                      </div>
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
