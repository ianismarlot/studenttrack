import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getMatieres, addMatiere, deleteMatiere, updateMatiere } from '../services/matieresService'
import { useNavigate, useParams } from 'react-router-dom'

function MatieresPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const { anneeId, semestreId, ueId } = useParams()
  const [matieres, setMatieres] = useState([])
  const [nom, setNom] = useState('')
  const [credits, setCredits] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [notesCC, setNotesCC] = useState([''])
  const [noteExamen, setNoteExamen] = useState('')

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    const data = await getMatieres(currentUser.uid, anneeId, semestreId, ueId)
    setMatieres(data)
  }

  async function handleAjouter(e) {
    e.preventDefault()
    await addMatiere(currentUser.uid, anneeId, semestreId, ueId, {
      nom,
      credits: Number(credits),
      notesCC: [],
      noteExamen: null,
      moyenneCC: null,
      moyenne: null
    })
    setNom('')
    setCredits('')
    setShowForm(false)
    charger()
  }

  function calculerMoyenneCC(notes) {
    const valides = notes.filter(n => n !== '' && n !== null && n !== undefined)
    if (valides.length === 0) return null
    const somme = valides.reduce((acc, n) => acc + Number(n), 0)
    return Math.round((somme / valides.length) * 100) / 100
  }

  function calculerMoyenne(moyCC, examen) {
    if (moyCC === null || examen === null || examen === '') return null
    return Math.round((moyCC * 0.4 + Number(examen) * 0.6) * 100) / 100
  }

  async function handleSauvegarderNotes(matiereId) {
    const notesValides = notesCC.filter(n => n !== '')
    const moyenneCC = calculerMoyenneCC(notesValides)
    const moyenne = calculerMoyenne(moyenneCC, noteExamen)

    await updateMatiere(currentUser.uid, anneeId, semestreId, ueId, matiereId, {
      notesCC: notesValides.map(Number),
      noteExamen: noteExamen !== '' ? Number(noteExamen) : null,
      moyenneCC,
      moyenne
    })
    setEditId(null)
    setNotesCC([''])
    setNoteExamen('')
    charger()
  }

  function couleurNote(note) {
    if (note === null || note === undefined) return 'text-gray-400'
    if (note < 10) return 'text-red-500'
    if (note < 12) return 'text-orange-500'
    return 'text-green-500'
  }

  function ajouterChampCC() {
    if (notesCC.length < 5) setNotesCC([...notesCC, ''])
  }

  function supprimerChampCC(index) {
    if (notesCC.length > 1) {
      const nouvelles = notesCC.filter((_, i) => i !== index)
      setNotesCC(nouvelles)
    }
  }

  function modifierNoteCC(index, valeur) {
    const nouvelles = [...notesCC]
    nouvelles[index] = valeur
    setNotesCC(nouvelles)
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-indigo-700">📝 Matières</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            + Ajouter une matière
          </button>
          <button
            onClick={() => navigate(`/annees/${anneeId}/semestres/${semestreId}/ue`)}
            className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
          >
            Retour
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAjouter} className="bg-white p-6 rounded-xl shadow mb-6 flex gap-4 items-end flex-wrap">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-600">Nom de la matière</label>
            <input
              className="border p-2 rounded-lg"
              placeholder="ex: Algèbre, Physique..."
              value={nom}
              onChange={e => setNom(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-600">Crédits</label>
            <input
              className="border p-2 rounded-lg w-24"
              type="number"
              placeholder="ex: 3"
              value={credits}
              onChange={e => setCredits(e.target.value)}
              required
              min="1"
            />
          </div>
          <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600" type="submit">
            Enregistrer
          </button>
        </form>
      )}

      <div className="flex flex-col gap-4">
        {matieres.length === 0 && (
          <p className="text-gray-400 text-center mt-12">Aucune matière ajoutée pour l'instant.</p>
        )}
        {matieres.map(matiere => (
          <div key={matiere.id} className="bg-white rounded-xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-xl font-bold text-indigo-700">{matiere.nom}</h2>
                <p className="text-gray-400 text-sm">{matiere.credits} crédits</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-xs text-gray-400">Moy. CC</p>
                  <p className={`font-bold text-lg ${couleurNote(matiere.moyenneCC)}`}>
                    {matiere.moyenneCC !== null && matiere.moyenneCC !== undefined ? matiere.moyenneCC : '—'}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400">Examen</p>
                  <p className={`font-bold text-lg ${couleurNote(matiere.noteExamen)}`}>
                    {matiere.noteExamen !== null && matiere.noteExamen !== undefined ? matiere.noteExamen : '—'}
                  </p>
                </div>
                <div className="text-center border-l pl-4">
                  <p className="text-xs text-gray-400">Moyenne finale</p>
                  <p className={`font-bold text-2xl ${couleurNote(matiere.moyenne)}`}>
                    {matiere.moyenne !== null && matiere.moyenne !== undefined ? matiere.moyenne : '—'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditId(editId === matiere.id ? null : matiere.id)
                    setNotesCC(matiere.notesCC && matiere.notesCC.length > 0 ? matiere.notesCC.map(String) : [''])
                    setNoteExamen(matiere.noteExamen !== null && matiere.noteExamen !== undefined ? String(matiere.noteExamen) : '')
                  }}
                  className="bg-indigo-400 text-white px-3 py-2 rounded-lg text-sm hover:bg-indigo-500"
                >
                  ✏️ Notes
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Supprimer cette matière ?')) {
                      deleteMatiere(currentUser.uid, anneeId, semestreId, ueId, matiere.id).then(charger)
                    }
                  }}
                  className="bg-red-400 text-white px-3 py-2 rounded-lg text-sm hover:bg-red-500"
                >
                  🗑
                </button>
              </div>
            </div>

            {editId === matiere.id && (
              <div className="border-t pt-4 mt-2">
                <div className="flex gap-6 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-sm font-semibold text-gray-600">Notes CC (40%)</p>
                      {notesCC.length < 5 && (
                        <button
                          type="button"
                          onClick={ajouterChampCC}
                          className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs hover:bg-indigo-200"
                        >
                          + Ajouter CC
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      {notesCC.map((note, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <span className="text-xs text-gray-400 w-12">CC {index + 1}</span>
                          <input
                            className="border p-1 rounded w-20 text-center"
                            type="number"
                            min="0"
                            max="20"
                            placeholder="0-20"
                            value={note}
                            onChange={e => modifierNoteCC(index, e.target.value)}
                          />
                          {notesCC.length > 1 && (
                            <button
                              type="button"
                              onClick={() => supprimerChampCC(index)}
                              className="text-red-400 hover:text-red-600 text-xs"
                            >
                              ✗
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    {notesCC.some(n => n !== '') && (
                      <p className="text-xs text-gray-400 mt-2">
                        Moy. CC = {calculerMoyenneCC(notesCC.filter(n => n !== ''))}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-2">Examen final (60%)</p>
                    <input
                      className="border p-1 rounded w-20 text-center"
                      type="number"
                      min="0"
                      max="20"
                      placeholder="0-20"
                      value={noteExamen}
                      onChange={e => setNoteExamen(e.target.value)}
                    />
                  </div>

                  {notesCC.some(n => n !== '') && noteExamen !== '' && (
                    <div className="flex items-end">
                      <div className="bg-indigo-50 px-4 py-2 rounded-lg">
                        <p className="text-xs text-gray-400">Moyenne finale</p>
                        <p className={`font-bold text-xl ${couleurNote(calculerMoyenne(calculerMoyenneCC(notesCC.filter(n => n !== '')), noteExamen))}`}>
                          {calculerMoyenne(calculerMoyenneCC(notesCC.filter(n => n !== '')), noteExamen)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => handleSauvegarderNotes(matiere.id)}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-600"
                  >
                    ✓ Sauvegarder
                  </button>
                  <button
                    onClick={() => setEditId(null)}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-400"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default MatieresPage