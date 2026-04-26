import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getUE, addUE, deleteUE } from '../services/ueService'
import { useNavigate, useParams } from 'react-router-dom'

function UEPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const { anneeId, semestreId } = useParams()
  const [ues, setUes] = useState([])
  const [nom, setNom] = useState('')
  const [credits, setCredits] = useState('')
  const [type, setType] = useState('majeure')
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    const data = await getUE(currentUser.uid, anneeId, semestreId)
    setUes(data)
  }

  async function handleAjouter(e) {
    e.preventDefault()

    const creditsNum = Number(credits)

    if (type === 'majeure' && (creditsNum < 4 || creditsNum > 8)) {
      alert('Une UE Majeure doit avoir entre 4 et 8 crédits')
      return
    }
    if (type === 'mineure' && (creditsNum < 1 || creditsNum > 3)) {
    alert('Une UE Mineure doit avoir entre 1 et 3 crédits')
    return
    }

    await addUE(currentUser.uid, anneeId, semestreId, {
      nom,
      credits: creditsNum,
      type
    })
    setNom('')
    setCredits('')
    setType('majeure')
    setShowForm(false)
    charger()
  }

  async function handleSupprimer(ueId) {
    if (window.confirm('Supprimer cette UE ?')) {
      await deleteUE(currentUser.uid, anneeId, semestreId, ueId)
      charger()
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-indigo-700">📖 Unités d'Enseignement</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            + Ajouter une UE
          </button>
          <button
            onClick={() => navigate(`/annees/${anneeId}/semestres`)}
            className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
          >
            Retour
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAjouter} className="bg-white p-6 rounded-xl shadow mb-6 flex gap-4 items-end flex-wrap">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-600">Nom de l'UE</label>
            <input
              className="border p-2 rounded-lg"
              placeholder="ex: Mathématiques..."
              value={nom}
              onChange={e => setNom(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-600">Type</label>
            <select
              className="border p-2 rounded-lg"
              value={type}
              onChange={e => {
                setType(e.target.value)
                setCredits('')
              }}
            >
              <option value="majeure">Majeure (4–8 crédits)</option>
              <option value="mineure">Mineure (1–3 crédits)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-600">
                Crédits {type === 'majeure' ? '(4–8)' : '(1–3)'}
            </label>
            <input
              className="border p-2 rounded-lg w-24"
              type="number"
              placeholder={type === 'majeure' ? '4 à 8' : '1 à 3'}
              value={credits}
              onChange={e => setCredits(e.target.value)}
              required
              min={type === 'majeure' ? 4 : 1}
              max={type === 'majeure' ? 8 : 3}
            />
          </div>

          <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600" type="submit">
            Enregistrer
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ues.length === 0 && (
          <p className="text-gray-400">Aucune UE ajoutée pour l'instant.</p>
        )}
        {ues.map(ue => (
          <div key={ue.id} className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-bold text-indigo-700">{ue.nom}</h2>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${ue.type === 'majeure' ? 'bg-indigo-100 text-indigo-700' : 'bg-orange-100 text-orange-600'}`}>
                {ue.type === 'majeure' ? 'Majeure' : 'Mineure'}
              </span>
            </div>
            <p className="text-gray-500 text-sm mt-1">{ue.credits} crédits ECTS</p>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => navigate(`/annees/${anneeId}/semestres/${semestreId}/ue/${ue.id}/matieres`)}
                className="bg-indigo-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-indigo-600"
              >
                Ouvrir
              </button>
              <button
                onClick={() => handleSupprimer(ue.id)}
                className="bg-red-400 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-500"
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default UEPage