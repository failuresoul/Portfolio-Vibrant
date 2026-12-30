import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const QUALITIES = ['high', 'medium', 'low', '2d']

const add = (list, id) => (list.includes(id) ? list : [...list, id])

export const useGame = create(
  persist(
    (set) => ({
      introSeen: false,
      soundOn: false,
      musicVolume: 0.5,
      sfxVolume: 0.7,
      reducedMotion: false, // the switch in the settings; the system preference counts too
      quality: '2d',
      qualityChosen: false, // true once the visitor picks a quality, so detection stops overriding it
      visitedKingdoms: [],
      watchedEpisodes: [], // "kingdom/slug"
      ravenSent: false, // the contact form was sent
      questLog: [], // ids of finished quests
      place: null, // the kingdom visited last: flights start there; not saved
      selected: null, // the kingdom picked on the 3D map; not saved
      panel: null, // the open HUD panel: 'quests' | 'places' | 'settings'; not saved
      covered: false, // true while a dialog lies over the page, so the 3D scenes can rest; not saved
      cinematic: false, // true while a cutscene covers the page; not saved

      openPanel: (panel) => set({ panel }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setCinematic: (cinematic) => set({ cinematic }),
      seeIntro: () => set({ introSeen: true }),
      setSound: (soundOn) => set({ soundOn }),
      setVolumes: (volumes) => set(volumes),
      setDetectedQuality: (quality) => set((state) => (state.qualityChosen ? {} : { quality })),
      setQuality: (quality) => set({ quality, qualityChosen: true }),
      setAutoQuality: (quality) => set({ quality, qualityChosen: false }),
      select: (selected) => set({ selected }),
      visitKingdom: (id) => set((state) => ({ visitedKingdoms: add(state.visitedKingdoms, id), place: id, selected: id })),
      watchEpisode: (id) => set((state) => ({ watchedEpisodes: add(state.watchedEpisodes, id) })),
      sendRaven: () => set({ ravenSent: true }),
      finishQuest: (id) => set((state) => ({ questLog: add(state.questLog, id) })),
    }),
    {
      name: 'lantern-crown',
      version: 1,
      // soundOn is left out, so every visit starts muted
      partialize: ({ introSeen, musicVolume, sfxVolume, reducedMotion, quality, qualityChosen, visitedKingdoms, watchedEpisodes, ravenSent, questLog }) => ({
        introSeen, musicVolume, sfxVolume, reducedMotion, quality, qualityChosen, visitedKingdoms, watchedEpisodes, ravenSent, questLog,
      }),
    },
  ),
)
