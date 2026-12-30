import { loadRealm } from './content.mjs'

const { todos } = loadRealm()
console.log(`TODO: ${todos.length} missing facts, hidden on the site`)
for (const todo of todos) console.log(`  TODO ${todo}`)
