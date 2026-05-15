export const CHAPTERS = [
  {
    id: 1,
    title: "Nombres complexes, partie algébrique",
    color: "#7C3AED",
    light: "#EDE9FE",
    total: 123,
  },
  {
    id: 2,
    title: "Nombres complexes, partie géométrique",
    color: "#2563EB",
    light: "#DBEAFE",
    total: 95,
  },
  {
    id: 3,
    title: "Nombres complexes et trigonométrie",
    color: "#0891B2",
    light: "#CFFAFE",
    total: 73,
  },
  {
    id: 4,
    title: "Équations polynomiales",
    color: "#059669",
    light: "#D1FAE5",
    total: 81,
  },
  {
    id: 5,
    title: "Utilisation des nombres complexes",
    color: "#D97706",
    light: "#FEF3C7",
    total: 71,
  },
  {
    id: 6,
    title: "Divisibilité",
    color: "#DC2626",
    light: "#FEE2E2",
    total: 97,
  },
  {
    id: 7,
    title: "PGCD",
    color: "#DB2777",
    light: "#FCE7F3",
    total: 84,
  },
  {
    id: 8,
    title: "Nombres premiers",
    color: "#7C3AED",
    light: "#EDE9FE",
    total: 97,
  },
  {
    id: 9,
    title: "Matrices et opérations élémentaires",
    color: "#2563EB",
    light: "#DBEAFE",
    total: 69,
  },
  {
    id: 10,
    title: "Graphes",
    color: "#059669",
    light: "#D1FAE5",
    total: 57,
  },
  {
    id: 11,
    title: "Utilisation des matrices",
    color: "#D97706",
    light: "#FEF3C7",
    total: 36,
  },
]

export const TOTAL_EXERCISES = CHAPTERS.reduce((s, c) => s + c.total, 0)

// Generate exercise ids: "ch1_ex1", "ch1_ex2", etc.
export function exoId(chapterId, exoNum) {
  return `ch${chapterId}_ex${exoNum}`
}

export function allExoIds() {
  const ids = []
  for (const ch of CHAPTERS) {
    for (let i = 1; i <= ch.total; i++) {
      ids.push(exoId(ch.id, i))
    }
  }
  return ids
}
