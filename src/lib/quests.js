// Quests come from content/realm.config.json. A goal is a path to visit (or its start), or all kingdoms.
export const finishedQuests = (quests, { pathname, visitedKingdoms, kingdomCount }) =>
  quests
    .filter(({ goal }) => (goal.allKingdoms ? visitedKingdoms.length >= kingdomCount : pathname.startsWith(goal.path)))
    .map(({ id }) => id)
