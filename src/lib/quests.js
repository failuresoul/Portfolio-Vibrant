// Quests come from content/realm.config.json. A goal is a path to visit (or its start), all kingdoms, a number of
// episodes, every episode of one season, or a sent message. `seasons` is [{ id, slugs }] and `watchedEpisodes` holds "kingdom/slug".
export function finishedQuests(quests, { pathname, visitedKingdoms, watchedEpisodes = [], ravenSent = false, seasons }) {
  const whole = ({ id, slugs }) => slugs.length > 0 && slugs.every((slug) => watchedEpisodes.includes(`${id}/${slug}`))
  const reached = (goal) => {
    if (goal.allKingdoms) return visitedKingdoms.length >= seasons.length
    if (goal.episodes) return watchedEpisodes.length >= goal.episodes
    if (goal.raven) return ravenSent
    if (goal.season) return seasons.some(whole)
    return pathname.startsWith(goal.path)
  }
  return quests.filter(({ goal }) => reached(goal)).map(({ id }) => id)
}
