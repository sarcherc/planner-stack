const OUTLINE_PRESETS = {
  grid: { left: 1.5, right: 3, top: 1.5, bottom: 1.5 },
  collage: { left: 1.5, right: 1.5, top: 1.5, bottom: 1.5 },
  polaroid: { left: 2, right: 2, top: 2, bottom: 2 },
  igtag: { left: 1.5, right: 1.5, top: 1.5, bottom: 1.5 },
}

/**
 * Render an image with a solid colored outline onto a high-DPI canvas.
 * Avoids CSS/Canvas filter so html2canvas exports match the CSS drop-shadow
 * outline shown in the live preview across all browsers (including iOS Safari).
 */
export function createOutlinedCanvas(
  doc,
  img,
  { displayWidth, displayHeight, color, preset = 'collage', scale = 3 }
) {
  if (
    !img ||
    !img.complete ||
    img.naturalWidth === 0 ||
    displayWidth <= 0 ||
    displayHeight <= 0
  ) {
    return null
  }

  const offsets = OUTLINE_PRESETS[preset] || OUTLINE_PRESETS.collage
  const padLeft = Math.ceil(offsets.left) + 1
  const padRight = Math.ceil(offsets.right) + 1
  const padTop = Math.ceil(offsets.top) + 1
  const padBottom = Math.ceil(offsets.bottom) + 1

  const drawW = Math.max(1, Math.round(displayWidth * scale))
  const drawH = Math.max(1, Math.round(displayHeight * scale))
  const pL = Math.round(padLeft * scale)
  const pR = Math.round(padRight * scale)
  const pT = Math.round(padTop * scale)
  const pB = Math.round(padBottom * scale)

  // 1. Build a solid-color silhouette matching the image's alpha mask
  const silCanvas = document.createElement('canvas')
  silCanvas.width = drawW
  silCanvas.height = drawH
  const silCtx = silCanvas.getContext('2d')
  if (!silCtx) return null

  silCtx.imageSmoothingEnabled = true
  silCtx.imageSmoothingQuality = 'high'
  silCtx.drawImage(img, 0, 0, drawW, drawH)

  // Strip near-invisible fringe noise (<10% opacity) so multi-angle stamping stays crisp
  try {
    const imageData = silCtx.getImageData(0, 0, drawW, drawH)
    const data = imageData.data
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 24) data[i] = 0
    }
    silCtx.putImageData(imageData, 0, 0)
  } catch {
    // Ignore if canvas is cross-origin tainted
  }

  silCtx.globalCompositeOperation = 'source-in'
  silCtx.fillStyle = color
  silCtx.fillRect(0, 0, drawW, drawH)

  // 2. Stamp the silhouette around the perimeter, then draw the original image on top
  const outCanvas = doc.createElement('canvas')
  outCanvas.width = drawW + pL + pR
  outCanvas.height = drawH + pT + pB
  const outCtx = outCanvas.getContext('2d')
  if (!outCtx) return null

  outCtx.imageSmoothingEnabled = true
  outCtx.imageSmoothingQuality = 'high'

  const L = offsets.left * scale
  const R = offsets.right * scale
  const T = offsets.top * scale
  const B = offsets.bottom * scale
  const cx = (R - L) / 2
  const cy = (B - T) / 2
  const rx = (L + R) / 2
  const ry = (T + B) / 2

  const rings = [
    { frac: 1, steps: 24 },
    { frac: 0.5, steps: 12 },
  ]
  for (const ring of rings) {
    for (let i = 0; i < ring.steps; i++) {
      const angle = (i / ring.steps) * Math.PI * 2
      const dx = cx + Math.cos(angle) * rx * ring.frac
      const dy = cy + Math.sin(angle) * ry * ring.frac
      outCtx.drawImage(silCanvas, pL + dx, pT + dy)
    }
  }
  outCtx.drawImage(silCanvas, pL + cx, pT + cy)

  outCtx.drawImage(img, pL, pT, drawW, drawH)

  return {
    canvas: outCanvas,
    width: displayWidth + padLeft + padRight,
    height: displayHeight + padTop + padBottom,
    padTop,
    padRight,
    padBottom,
    padLeft,
  }
}

/**
 * Replace cutout images inside html2canvas's cloned DOM with pre-outlined canvases.
 */
export function replaceOutlinedImagesForExport(origRoot, clonedDoc, clonedRoot, scale = 3) {
  const origImgs = origRoot.querySelectorAll('img[data-cutout-outline]')
  const clonedImgs = clonedRoot.querySelectorAll('img[data-cutout-outline]')

  clonedImgs.forEach((clonedImg, idx) => {
    const origImg = origImgs[idx]
    if (!origImg) return

    const preset = clonedImg.getAttribute('data-cutout-outline') || 'collage'
    const color = clonedImg.getAttribute('data-outline-color')
    if (!color) return

    const displayWidth =
      clonedImg.offsetWidth > 0 ? clonedImg.offsetWidth : origImg.offsetWidth
    const displayHeight =
      clonedImg.offsetHeight > 0 ? clonedImg.offsetHeight : origImg.offsetHeight

    const result = createOutlinedCanvas(clonedDoc, origImg, {
      displayWidth,
      displayHeight,
      color,
      preset,
      scale,
    })
    if (!result) return

    const { canvas, width, height, padTop, padRight, padBottom, padLeft } = result
    canvas.className = clonedImg.className
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    canvas.style.maxWidth = 'none'
    canvas.style.maxHeight = 'none'
    canvas.style.flexShrink = '0'
    canvas.style.filter = 'none'
    canvas.style.margin = `${-padTop}px ${-padRight}px ${-padBottom}px ${-padLeft}px`

    clonedImg.parentNode?.replaceChild(canvas, clonedImg)
  })
}

/**
 * Pre-rasterize SVG icons at export scale (e.g. 3x) so html2canvas doesn't
 * rasterize them at 1x CSS size (12x12) and upscale them into jagged/clipped icons.
 */
export async function prepareCrispSvgsForExport(origRoot, scale = 3) {
  const svgs = Array.from(origRoot.querySelectorAll('svg[data-export-svg]'))
  const serializer = new XMLSerializer()

  return Promise.all(
    svgs.map(
      (svg) =>
        new Promise((resolve) => {
          const cs = window.getComputedStyle(svg)
          const width = parseFloat(cs.width) || 12
          const height = parseFloat(cs.height) || 12
          const pxW = Math.max(1, Math.round(width * scale))
          const pxH = Math.max(1, Math.round(height * scale))

          const clone = svg.cloneNode(true)
          clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
          clone.setAttribute('width', `${pxW}`)
          clone.setAttribute('height', `${pxH}`)

          const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
            serializer.serializeToString(clone)
          )}`

          const img = new Image()
          img.onload = () => {
            const canvas = document.createElement('canvas')
            canvas.width = pxW
            canvas.height = pxH
            const ctx = canvas.getContext('2d')
            if (ctx) {
              ctx.drawImage(img, 0, 0, pxW, pxH)
              resolve({ width, height, sourceCanvas: canvas })
            } else {
              resolve(null)
            }
          }
          img.onerror = () => resolve(null)
          img.src = svgUrl
        })
    )
  )
}

/**
 * Replace marked SVG icons inside html2canvas's cloned DOM with the 3x canvases.
 */
export function replaceSvgsForExport(clonedDoc, clonedRoot, renderedSvgs) {
  if (!Array.isArray(renderedSvgs) || renderedSvgs.length === 0) return
  const clonedSvgs = clonedRoot.querySelectorAll('svg[data-export-svg]')

  clonedSvgs.forEach((clonedSvg, idx) => {
    const item = renderedSvgs[idx]
    if (!item?.sourceCanvas) return

    const canvas = clonedDoc.createElement('canvas')
    canvas.width = item.sourceCanvas.width
    canvas.height = item.sourceCanvas.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(item.sourceCanvas, 0, 0)

    canvas.style.width = `${item.width}px`
    canvas.style.height = `${item.height}px`
    canvas.style.display = 'block'
    canvas.style.flexShrink = '0'

    clonedSvg.parentNode?.replaceChild(canvas, clonedSvg)
  })
}
