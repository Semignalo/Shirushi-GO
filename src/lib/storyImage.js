import { STORY_TEMPLATE } from '../config.js'

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function withFontSize(font, size) {
  return font.replace(/\d+(\.\d+)?px/, `${size}px`)
}

// Shrinks the font size in 2px steps until the name fits maxWidth, so long
// names don't overflow the template instead of looking broken.
function fitFontSize(ctx, text, font, maxWidth, minSize = 28) {
  let size = parseFloat(font.match(/(\d+(\.\d+)?)px/)[1])
  ctx.font = font
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 2
    ctx.font = withFontSize(font, size)
  }
}

export async function generateStoryImage(name) {
  const { src, width, height, name: nameStyle } = STORY_TEMPLATE

  if (document.fonts?.load) {
    await document.fonts.load(nameStyle.font).catch(() => {})
  }

  const template = await loadImage(src)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  ctx.drawImage(template, 0, 0, width, height)

  ctx.fillStyle = nameStyle.color
  ctx.textAlign = nameStyle.align
  ctx.textBaseline = nameStyle.baseline || 'middle'
  fitFontSize(ctx, name, nameStyle.font, nameStyle.maxWidth, nameStyle.minSize)
  ctx.fillText(name, nameStyle.x, nameStyle.y)

  return canvas.toDataURL('image/png')
}
