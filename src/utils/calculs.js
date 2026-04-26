// Moyenne d'une matière (déjà calculée : CC * 0.4 + Examen * 0.6)
// Elle est stockée directement dans matiere.moyenne

// Moyenne d'une UE = Σ(moyenne matière × crédits) / Σ(crédits)
export function calculMoyenneUE(matieres) {
  const valides = matieres.filter(m => m.moyenne !== null && m.moyenne !== undefined)
  if (valides.length === 0) return null

  const sommePonderee = valides.reduce((acc, m) => acc + m.moyenne * m.credits, 0)
  const sommeCredits = valides.reduce((acc, m) => acc + m.credits, 0)

  if (sommeCredits === 0) return null
  return Math.round((sommePonderee / sommeCredits) * 100) / 100
}

// Moyenne d'un semestre = Σ(moyenne UE × crédits UE) / Σ(crédits UE)
export function calculMoyenneSemestre(ues) {
  const valides = ues.filter(ue => ue.moyenne !== null && ue.moyenne !== undefined)
  if (valides.length === 0) return null

  const sommePonderee = valides.reduce((acc, ue) => acc + ue.moyenne * ue.credits, 0)
  const sommeCredits = valides.reduce((acc, ue) => acc + ue.credits, 0)

  if (sommeCredits === 0) return null
  return Math.round((sommePonderee / sommeCredits) * 100) / 100
}

// Moyenne annuelle = moyenne des semestres
export function calculMoyenneAnnuelle(semestres) {
  const valides = semestres.filter(s => s.moyenne !== null && s.moyenne !== undefined)
  if (valides.length === 0) return null

  const somme = valides.reduce((acc, s) => acc + s.moyenne, 0)
  return Math.round((somme / valides.length) * 100) / 100
}

// Couleur selon la note
export function couleurNote(note) {
  if (note === null || note === undefined) return 'text-gray-400'
  if (note < 10) return 'text-red-500'
  if (note < 12) return 'text-orange-500'
  return 'text-green-500'
}

// Badge selon la moyenne
export function badgeMoyenne(note) {
  if (note === null || note === undefined) return { texte: 'En attente', classe: 'bg-gray-100 text-gray-500' }
  if (note < 10) return { texte: 'À rattraper', classe: 'bg-red-100 text-red-600' }
  if (note < 12) return { texte: 'Passable', classe: 'bg-orange-100 text-orange-600' }
  if (note < 14) return { texte: 'Assez bien', classe: 'bg-yellow-100 text-yellow-600' }
  if (note < 16) return { texte: 'Bien', classe: 'bg-green-100 text-green-600' }
  return { texte: 'Très bien', classe: 'bg-indigo-100 text-indigo-600' }
}