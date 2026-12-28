// MPL-2.0. Keep the same settings, routes and player if the TV refuses a WebGL context.
import { CanvasRenderer } from '@solidtv/renderer/canvas'
import { WebGlRenderer } from '@solidtv/renderer/webgl'
import * as effects from '@solidtv/renderer/canvas/shaders'
import { assetUrl } from '../utils/assetUrl.js'

// SolidTV constructs this once, on its own canvas. An extra WebGL probe would
// compete with the renderer for a context on memory-constrained televisions.
export function MixfinRenderer(options) {
  try {
    return new WebGlRenderer(options)
  } catch (error) {
    // A canvas already bound to GL can't be reused as a 2D surface.
    if (!options.canvas.getContext('2d')) throw error
  }
  const renderer = new CanvasRenderer(options)
  if (!renderer.context) throw new Error('Canvas 2D unavailable')
  return renderer
}

// SolidTV caches the original computed object. Both gradient updaters replace
// it, so subsequent nodes with the same values otherwise receive empty coordinates.
function cachedGradient(effect) {
  return {
    ...effect,
    update(node) {
      const values = this.computed
      effect.update.call(this, node)
      this.computed = Object.assign(values, this.computed)
    },
  }
}

export function configureCanvas(stage, faces) {
  const shaders = {
    rounded: effects.Rounded,
    roundedWithBorder: effects.RoundedWithBorder,
    roundedWithShadow: effects.RoundedWithShadow,
    roundedWithBorderWithShadow: effects.RoundedWithBorderAndShadow,
    shadow: effects.Shadow,
    holePunch: effects.HolePunch,
    radialGradient: cachedGradient(effects.RadialGradient),
    linearGradient: cachedGradient(effects.LinearGradient),
  }
  for (const name of Object.keys(shaders)) stage.shManager.registerShaderType(name, shaders[name])
  // Bind the original family names to the bundled fonts instead of GL atlases.
  return faces.map(({ family, file }) => ({ fontFamily: family, fontUrl: assetUrl(file) }))
}

// A preview is already painted beneath its frame. Canvas HolePunch uses
// destination-out, which would erase the preview along with the mask.
// Clip the overlay to the four corners, including on browsers before roundRect.
export const CanvasCornerMask = {
  ...effects.HolePunch,
  saveAndRestore: true,
  render(ctx, node, draw) {
    const { tx: x, ty: y } = node.globalTransform
    const { w, h } = this.props
    const [tl, tr, br, bl] = this.computed.radius
    ctx.beginPath()
    ctx.rect(x, y, w, h)
    ctx.moveTo(x + tl, y)
    ctx.arcTo(x + w, y, x + w, y + h, tr)
    ctx.arcTo(x + w, y + h, x, y + h, br)
    ctx.arcTo(x, y + h, x, y, bl)
    ctx.arcTo(x, y, x + w, y, tl)
    ctx.closePath()
    ctx.clip('evenodd')
    draw()
  },
}
