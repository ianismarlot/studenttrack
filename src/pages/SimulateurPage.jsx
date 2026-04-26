import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { getAnnees } from '../services/anneesService'
import { getSemestres } from '../services/semestresService'
import { getUE } from '../services/ueService'
import { getMatieres } from '../services/matieresService'
import { calculMoyenneUE, calculMoyenneSemestre, calculMoyenneAnnuelle, couleurNote, badgeMoyenne } from '../utils/calculs'

function SimulateurPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [annees, setAnnees] = useState([])
  const [simAnnees, setSimAnnees] = useState([])
  const [loading, setLoading] = useState(true)
  const [anneeSelectionnee, setAnneeSelectionnee] = useState(null)

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    setLoading(true)
    const anneesData = await getAnnees(currentUser.uid)

    const anneesCompletes = await Promise.all(
      anneesData.map(async (annee) => {
        const semestres = await getSemestres(currentUser.uid, annee.id)
        const semestresComplets = await Promise.all(
          semestres.map(async (semestre) => {
            const ues = await getUE(currentUser.uid, annee.id, semestre.id)
            const uesCompletes = await Promise.all(
              ues.map(async (ue) => {
                const matieres = await getMatieres(currentUser.uid, annee.id, semestre.id, ue.id)
                return { ...ue, matieres }
              })
            )
            return { ...semestre, ues: uesCompletes }
          })
        )
        return { ...annee, semestres: semestresComplets }
      })
    )

    setAnnees(anneesCompletes)
    setSimAnnees(JSON.parse(JSON.stringify(anneesCompletes)))
    if (anneesCompletes.length > 0) setAnneeSelectionnee(anneesCompletes[0].id)
    setLoading(false)
  }

  function calculerMoyenneMatiere(matiere) {
    if (matiere.notesCC && matiere.notesCC.length > 0 && matiere.noteExamen !== null) {
      const moyCC = matiere.notesCC.reduce((a, b) => a + b, 0) / matiere.notesCC.length
      return Math.round((moyCC * 0.4 + matiere.noteExamen * 0.6) * 100) / 100
    }
    return null
  }

  function modifierNoteExamen(anneeId, semestreId, ueId, matiereId, valeur) {
    setSimAnnees(prev => prev.map(annee => {
      if (annee.id !== anneeId) return annee
      return {
        ...annee,
        semestres: annee.semestres.map(sem => {
          if (sem.id !== semestreId) return sem
          return {
            ...sem,
            ues: sem.ues.map(ue => {
              if (ue.id !== ueId) return ue
              return {
                ...ue,
                matieres: ue.matieres.map(mat => {
                  if (mat.id !== matiereId) return mat
                  return { ...mat, noteExamen: valeur !== '' ? Number(valeur) : null }
                })
              }
            })
          }
        })
      }
    }))
  }

  function modifierNoteCC(anneeId, semestreId, ueId, matiereId, index, valeur) {
    setSimAnnees(prev => prev.map(annee => {
      if (annee.id !== anneeId) return annee
      return {
        ...annee,
        semestres: annee.semestres.map(sem => {
          if (sem.id !== semestreId) return sem
          return {
            ...sem,
            ues: sem.ues.map(ue => {
              if (ue.id !== ueId) return ue
              return {
                ...ue,
                matieres: ue.matieres.map(mat => {
                  if (mat.id !== matiereId) return mat
                  const nouvCC = [...(mat.notesCC || [])]
                  nouvCC[index] = valeur !== '' ? Number(valeur) : null
                  return { ...mat, notesCC: nouvCC }
                })
              }
            })
          }
        })
      }
    }))
  }

  function reinitialiser() {
    setSimAnnees(JSON.parse(JSON.stringify(annees)))
  }

  const anneeSimulee = simAnnees.find(a => a.id === anneeSelectionnee)
  const anneeReelle = annees.find(a => a.id === anneeSelectionnee)

  function getMoyenneSimAnnee(annee) {
    if (!annee) return null
    const semMoyennes = annee.semestres.map(sem => {
      const ueMoyennes = sem.ues.map(ue => {
        const matMoyennes = ue.matieres.map(m => calculerMoyenneMatiere(m)).filter(m => m !== null)
        if (matMoyennes.length === 0) return { ...ue, moyenne: null }
        const moy = ue.matieres.reduce((acc, m) => {
          const mMoy = calculerMoyenneMatiere(m)
          if (mMoy === null) return acc
          return { sum: acc.sum + mMoy * m.credits, credits: acc.credits + m.credits }
        }, { sum: 0, credits: 0 })
        return { ...ue, moyenne: moy.credits > 0 ? Math.round(moy.sum / moy.credits * 100) / 100 : null }
      })
      return calculMoyenneSemestre(ueMoyennes)
    }).filter(m => m !== null)
    if (semMoyennes.length === 0) return null
    return Math.round(semMoyennes.reduce((a, b) => a + b, 0) / semMoyennes.length * 100) / 100
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-indigo-700">🎮 Simulateur de notes</h1>
        <div className="flex gap-3">
          <button
            onClick={reinitialiser}
            className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
          >
            🔄 Réinitialiser
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
          >
            ← Retour
          </button>
        </div>
      </div>

      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-6">
        <p className="text-indigo-700 text-sm font-semibold">
          ℹ️ Les modifications ici sont temporaires. Tes vraies notes ne seront jamais modifiées.
        </p>
      </div>

      {loading ? (
        <p className="text-indigo-600 text-xl font-semibold text-center">Chargement...</p>
      ) : annees.length === 0 ? (
        <p className="text-gray-400 text-center">Aucune donnée disponible pour simuler.</p>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex gap-3">
            {annees.map(annee => (
              <button
                key={annee.id}
                onClick={() => setAnneeSelectionnee(annee.id)}
                className={`px-4 py-2 rounded-lg font-semibold ${anneeSelectionnee === annee.id ? 'bg-indigo-600 text-white' : 'bg-white text-indigo-600 border border-indigo-300'}`}
              >
                {annee.nom}
              </button>
            ))}
          </div>

          {anneeSimulee && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-xl shadow p-4 text-center">
                  <p className="text-sm text-gray-400 mb-1">Moyenne réelle</p>
                  <p className={`text-4xl font-bold ${couleurNote(getMoyenneSimAnnee(anneeReelle))}`}>
                    {getMoyenneSimAnnee(anneeReelle) ?? '—'}
                  </p>
                </div>
                <div className="bg-indigo-50 rounded-xl shadow p-4 text-center border-2 border-indigo-300">
                  <p className="text-sm text-indigo-500 mb-1">Moyenne simulée</p>
                  <p className={`text-4xl font-bold ${couleurNote(getMoyenneSimAnnee(anneeSimulee))}`}>
                    {getMoyenneSimAnnee(anneeSimulee) ?? '—'}
                  </p>
                </div>
              </div>

              {anneeSimulee.semestres.map(semestre => (
                <div key={semestre.id} className="bg-white rounded-xl shadow p-6">
                  <h2 className="text-xl font-bold text-indigo-700 mb-4">{semestre.nom}</h2>
                  {semestre.ues.map(ue => (
                    <div key={ue.id} className="mb-4">
                      <h3 className="font-semibold text-gray-700 mb-2">{ue.nom}</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="text-left p-2 text-gray-600">Matière</th>
                              <th className="text-center p-2 text-gray-600">Notes CC</th>
                              <th className="text-center p-2 text-gray-600">Examen</th>
                              <th className="text-center p-2 text-gray-600">Moyenne</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ue.matieres.map(matiere => (
                              <tr key={matiere.id} className="border-t">
                                <td className="p-2 font-semibold">{matiere.nom}</td>
                                <td className="p-2">
                                  <div className="flex gap-1 justify-center flex-wrap">
                                    {(matiere.notesCC || []).map((note, i) => (
                                      <input
                                        key={i}
                                        type="number"
                                        min="0"
                                        max="20"
                                        value={note ?? ''}
                                        onChange={e => modifierNoteCC(anneeSimulee.id, semestre.id, ue.id, matiere.id, i, e.target.value)}
                                        className="border rounded w-14 text-center p-1 bg-indigo-50"
                                      />
                                    ))}
                                  </div>
                                </td>
                                <td className="p-2 text-center">
                                  <input
                                    type="number"
                                    min="0"
                                    max="20"
                                    value={matiere.noteExamen ?? ''}
                                    onChange={e => modifierNoteExamen(anneeSimulee.id, semestre.id, ue.id, matiere.id, e.target.value)}
                                    className="border rounded w-16 text-center p-1 bg-indigo-50"
                                  />
                                </td>
                                <td className={`p-2 text-center font-bold ${couleurNote(calculerMoyenneMatiere(matiere))}`}>
                                  {calculerMoyenneMatiere(matiere) ?? '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default SimulateurPage