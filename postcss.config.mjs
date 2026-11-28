import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import customMedia from 'postcss-custom-media'

const breakpointFile = fileURLToPath(new URL('./src/styles/breakpoints.css', import.meta.url))

export default {
  plugins: [
    {
      postcssPlugin: 'shared-breakpoints',
      Once(root, { result }) {
        result.messages.push({ type: 'dependency', plugin: 'shared-breakpoints', file: breakpointFile })
        root.prepend(readFileSync(breakpointFile, 'utf8'))
      },
    },
    customMedia(),
  ],
}
