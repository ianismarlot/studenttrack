import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getSemestres, addSemestre, deleteSemestre } from '../services/semestresService'
import { useNavigate, useParams } from 'react-router-dom'

function SemestresPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const { anneeId } = useParams()
  const [semestres, setSemestres] = useState([])
  const [nom, setNom] = useState('')
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    const data = await getSemestres(currentUser.uid, anneeId)
    setSemestres(data)
  }

  async function handleAjouter(e) {
    e.preventDefault()
    await addSemestre(currentUser.uid, anneeId, { nom })
    setNom('')
    setShowForm(false)
    charger()
  }

  async function handleSupprimer(semestreId) {
    if (window.confirm('Supprimer ce semestre ?')) {
      await deleteSemestre(currentUser.uid, anneeId, semestreId)
      charger()
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-indigo-700">📅 Semestres</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            + Ajouter un semestre
          </button>
          <button
            onClick={() => navigate('/annees')}
            className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
          >
            Retour
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAjouter} className="bg-white p-6 rounded-xl shadow mb-6 flex gap-4 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-600">Nom du semestre</label>
            <input
              className="border p-2 rounded-lg"
              placeholder="ex: S1, S2..."
              value={nom}
              onChange={e => setNom(e.target.value)}
              required
            />
          </div>
          <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600" type="submit">
            Enregistrer
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {semestres.length === 0 && (
          <p className="text-gray-400">Aucun semestre ajouté pour l'instant.</p>
        )}
        {semestres.map(semestre => (
          <div key={semestre.id} className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-xl font-bold text-indigo-700">{semestre.nom}</h2>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => navigate(`/annees/${anneeId}/semestres/${semestre.id}/ue`)}
                className="bg-indigo-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-indigo-600"
              >
                Ouvrir
              </button>
              <button
                onClick={() => handleSupprimer(semestre.id)}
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

export default SemestresPage