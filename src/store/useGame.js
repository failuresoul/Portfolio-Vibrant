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
      quality: '2d',
      qualityChosen: false, // true once the visitor picks a quality, so detection stops overriding it
      visitedKingdoms: [],
      questLog: [], // ids of finished quests
      cinematic: false, // true while a cutscene covers the page; not saved

      setCinematic: (cinematic) => set({ cinematic }),
      seeIntro: () => set({ introSeen: true }),
      setSound: (soundOn) => set({ soundOn }),
      setVolumes: (volumes) => set(volumes),
      setDetectedQuality: (quality) => set((state) => (state.qualityChosen ? {} : { quality })),
      setQuality: (quality) => set({ quality, qualityChosen: true }),
      setAutoQuality: (quality) => set({ quality, qualityChosen: false }),
      visitKingdom: (id) => set((state) => ({ visitedKingdoms: add(state.visitedKingdoms, id) })),
      finishQuest: (id) => set((state) => ({ questLog: add(state.questLog, id) })),
    }),
    {
      name: 'lantern-crown',
      version: 1,
      // soundOn is left out, so every visit starts muted
      partialize: ({ introSeen, musicVolume, sfxVolume, quality, qualityChosen, visitedKingdoms, questLog }) => ({
        introSeen, musicVolume, sfxVolume, quality, qualityChosen, visitedKingdoms, questLog,
      }),
    },
  ),
)
