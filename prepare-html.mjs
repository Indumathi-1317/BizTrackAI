import { copyFileSync } from 'node:fs'

copyFileSync(new URL('./index.template.html', import.meta.url), new URL('./index.html', import.meta.url))
