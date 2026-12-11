import { createRemToPxProcessor } from '@unocss/preset-wind4/utils'

import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetWind4,
  transformerDirectives,
  transformerVariantGroup,
} from 'unocss'

const BASE_FONT_SIZE = 4
const SAFARI_164_PLACEHOLDER_COLOR_MIX_RE = /::placeholder\s*\{[^}]*color-mix\([^)]*currentColor[^)]*\)[^}]*\}/g

function sanitizeSafari164PlaceholderCss(css: string | undefined) {
  if (typeof css !== 'string' || !css.includes('color-mix('))
    return css
  // Safari/iOS 16.4–16.5 在 ::placeholder 中计算 color-mix(..., currentColor ...) 会触发 WebKit 崩溃（Bug 256171）
  return css.replace(
    SAFARI_164_PLACEHOLDER_COLOR_MIX_RE,
    '::placeholder {\n  opacity: 1;\n  color: #9ca3af;\n}',
  )
}

function patchWind4ForSafari164(preset: ReturnType<typeof presetWind4>) {
  if (!preset.preflights)
    return preset
  return {
    ...preset,
    preflights: preset.preflights.map(preflight => ({
      ...preflight,
      getCSS(ctx: Parameters<typeof preflight.getCSS>[0]) {
        const result = preflight.getCSS(ctx)
        if (result && typeof (result as Promise<string | undefined>).then === 'function')
          return (result as Promise<string | undefined>).then(sanitizeSafari164PlaceholderCss)
        return sanitizeSafari164PlaceholderCss(result as string | undefined)
      },
    })),
  }
}

export default defineConfig({
  shortcuts: [
    ['btn', 'px-6 py-3 rounded-4 border-none inline-block bg-green-400 text-white cursor-pointer outline-hidden hover:bg-green-600 disabled:cursor-default disabled:bg-gray-600 disabled:opacity-50'],
    ['a-c', 'items-center'],
    ['j-c', 'justify-center'],
    ['j-a', 'justify-around'],
    ['j-b', 'justify-between'],

  ],
  presets: [
    patchWind4ForSafari164(presetWind4({
      preflights: {
        theme: {
          process: createRemToPxProcessor(BASE_FONT_SIZE),
        },
      },
    })),
    presetAttributify(),
    presetIcons({
      scale: 1.2,
    }),
  ],
  postprocess: [
    createRemToPxProcessor(BASE_FONT_SIZE),
  ],
  transformers: [
    transformerDirectives(),
    transformerVariantGroup(),
  ],
})
