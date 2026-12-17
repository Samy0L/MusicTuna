// Verifică structura cerută de proiect, ca să nu se strice pe parcurs:
// fiecare rută are machetă Excalidraw (375 + 1280 px), există componentele proprii
// cu props și emits, documentația pentru agent, skill-ul și fișierele Docker/Pages.
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const problems = []
const ok = (message) => console.log(`  ✓ ${message}`)
const fail = (message) => {
  problems.push(message)
  console.log(`  ✗ ${message}`)
}

// 1. Ecrane: fiecare rută cu nume (în afară de 404) are macheta ei.
const router = readFileSync('src/router.js', 'utf8')
// Set: un nume poate apărea și într-o redirecționare (ex. `{ name: 'autentificare', query }`), nu doar în rută.
const routeNames = [...new Set([...router.matchAll(/name: '([^']+)'/g)].map((match) => match[1]))].filter(
  (name) => name !== 'negasit',
)
if (routeNames.length >= 3) ok(`${routeNames.length} ecrane cu rută proprie: ${routeNames.join(', ')}`)
else fail(`sunt doar ${routeNames.length} ecrane cu rută; cerința este de minimum 3`)

for (const name of routeNames) {
  const file = `docs/machete/${name}.excalidraw`
  if (!existsSync(file)) {
    fail(`ruta „${name}” nu are macheta ${file}`)
    continue
  }
  const data = JSON.parse(readFileSync(file, 'utf8'))
  const frames = data.elements.filter((element) => element.type === 'frame').map((element) => element.name)
  if (data.type === 'excalidraw' && frames.some((f) => f.includes('375')) && frames.some((f) => f.includes('1280'))) {
    ok(`macheta ${file} are cadrele de 375 și 1280 px`)
  } else {
    fail(`${file} trebuie să conțină cadre (frames) cu „375” și „1280” în nume`)
  }
}

// 2. Componente proprii, cu props și emits.
const components = readdirSync('src/components').filter((file) => file.endsWith('.vue'))
const sources = components.map((file) => readFileSync(`src/components/${file}`, 'utf8'))
const withProps = sources.filter((source) => source.includes('defineProps(')).length
const withEmits = sources.filter((source) => source.includes('defineEmits(')).length
if (components.length >= 5 && withEmits >= 5) {
  ok(`${components.length} componente proprii: ${withProps} cu props, ${withEmits} cu emits`)
} else {
  fail(`componente: ${components.length} (${withEmits} cu emits); cerința este de minimum 5 cu props și emits`)
}

// 3. Documentația și infrastructura.
const required = [
  'AGENTS.md',
  'README.md',
  'docs/arhitectura.md',
  'docs/cerinte.md',
  'docs/ai-log.md',
  'Dockerfile',
  'compose.yaml',
  '.github/workflows/ci.yml',
  '.github/workflows/deploy-pages.yml',
]
const missing = required.filter((file) => !existsSync(file))
if (missing.length === 0) ok(`documentație și infrastructură: ${required.length} fișiere prezente`)
else missing.forEach((file) => fail(`lipsește ${file}`))

// 4. Skill propriu pentru agent, cu frontmatter valid.
const skillsDir = '.claude/skills'
const skills = existsSync(skillsDir)
  ? readdirSync(skillsDir).filter((dir) => existsSync(`${skillsDir}/${dir}/SKILL.md`))
  : []
const validSkills = skills.filter((dir) => {
  const text = readFileSync(`${skillsDir}/${dir}/SKILL.md`, 'utf8')
  return /^---\r?\n[\s\S]*?^name: .+$[\s\S]*?^description: .+$[\s\S]*?^---/m.test(text)
})
if (validSkills.length > 0) ok(`skill propriu: ${validSkills.map((dir) => `${skillsDir}/${dir}`).join(', ')}`)
else fail(`lipsește un skill în ${skillsDir}/<nume>/SKILL.md (cu name și description în frontmatter)`)

if (problems.length > 0) {
  console.error(`\n${problems.length} problemă(e) de structură.`)
  process.exit(1)
}
