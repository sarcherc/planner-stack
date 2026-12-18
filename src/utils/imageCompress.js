/**
 * Read an image File via FileReader, resize it so width <= maxWidth (default 600px),
 * and return a compressed Base64 Data URL.
 */
export function compressImageToBase64(file, maxWidth = 600, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('請選擇有效的圖片檔案'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('讀取圖片失敗'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('無法解析圖片內容'))
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const targetWidth = Math.round(img.width * scale)
        const targetHeight = Math.round(img.height * scale)

        const canvas = document.createElement('canvas')
        canvas.width = targetWidth
        canvas.height = targetHeight

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('無法初始化畫布進行壓縮'))
          return
        }

        ctx.clearRect(0, 0, targetWidth, targetHeight)
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

        // Preserve alpha transparency for PNG/WebP/GIF/SVG; use JPEG for opaque photos
        const keepAlpha =
          file.type === 'image/png' ||
          file.type === 'image/webp' ||
          file.type === 'image/gif' ||
          file.type === 'image/svg+xml'

        const base64 = keepAlpha
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL('image/jpeg', quality)
        resolve(base64)
      }
      img.src = reader.result
    }

    reader.readAsDataURL(file)
  })
}
