import { loadContent } from './content.mjs'

const { todos } = loadContent()
console.log(`TODO: ${todos.length} missing facts, hidden on the site`)
for (const todo of todos) console.log(`  TODO ${todo}`)
