import { readFileSync } from 'node:fs'
import customMedia from 'postcss-custom-media'

const breakpoints = readFileSync(new URL('./src/styles/breakpoints.css', import.meta.url), 'utf8')

export default {
  plugins: [
    {
      postcssPlugin: 'shared-breakpoints',
      Once(root) {
        root.prepend(breakpoints)
      },
    },
    customMedia(),
  ],
}
