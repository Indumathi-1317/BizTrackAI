import { copyFileSync, readdirSync, rmdirSync, unlinkSync } from 'node:fs'

const outputDirectory = new URL('./.pages/', import.meta.url)
const outputFiles = readdirSync(outputDirectory, { withFileTypes: true })

if (!outputFiles.some(file => file.name === 'index.html' && file.isFile())) {
  throw new Error('Production build is missing index.html')
}

for (const file of outputFiles) {
  if (!file.isFile() || !/^index\.html$|^built-[A-Za-z0-9._-]+$/.test(file.name)) {
    throw new Error(`Unexpected production build output: ${file.name}`)
  }
}

for (const file of outputFiles) {
  copyFileSync(new URL(file.name, outputDirectory), new URL(`./${file.name}`, import.meta.url))
}

for (const file of outputFiles) {
  unlinkSync(new URL(file.name, outputDirectory))
}

rmdirSync(outputDirectory)
