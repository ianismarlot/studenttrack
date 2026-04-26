import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getAnnees, addAnnee, deleteAnnee, archiverAnnee, desarchiverAnnee } from '../services/anneesService'
import { useNavigate } from 'react-router-dom'

function AnneesPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [annees, setAnnees] = useState([])
  const [nom, setNom] = useState('')
  const [anneeScolaire, setAnneeScolaire] = useState('')
  const [afficherFormulaire, setAfficherFormulaire] = useState(false)
  const [afficherArchives, setAfficherArchives] = useState(false)

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    const data = await getAnnees(currentUser.uid)
    setAnnees(data)
  }

  async function handleAjouter(e) {
    e.preventDefault()
    await addAnnee(currentUser.uid, { nom, anneeScolaire, archived: false })
    setNom('')
    setAnneeScolaire('')
    setAfficherFormulaire(false)
    charger()
  }

  async function handleSupprimer(anneeId) {
    if (window.confirm('Supprimer cette année ?')) {
      await deleteAnnee(currentUser.uid, anneeId)
      charger()
    }
  }

  async function handleArchiver(anneeId) {
    if (window.confirm('Archiver cette année ? Elle sera en lecture seule.')) {
      await archiverAnnee(currentUser.uid, anneeId)
      charger()
    }
  }

  async function handleDesarchiver(anneeId) {
    await desarchiverAnnee(currentUser.uid, anneeId)
    charger()
  }

  const anneesActives = annees.filter(a => !a.archived)
  const anneesArchivees = annees.filter(a => a.archived)

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-indigo-700">📚 Mes Années</h1>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
        >
          Retour
        </button>
      </div>

      <button
        onClick={() => setAfficherFormulaire(!afficherFormulaire)}
        className="mb-6 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
      >
        + Ajouter une année
      </button>

      {afficherFormulaire && (
        <form onSubmit={handleAjouter} className="bg-white p-6 rounded-xl shadow mb-6 flex flex-col gap-4 max-w-md">
          <input className="border p-3 rounded-lg" type="text" placeholder="Nom (ex: L1, L2, M1...)" value={nom} onChange={e => setNom(e.target.value)} required />
          <input className="border p-3 rounded-lg" type="text" placeholder="Année scolaire (ex: 2024-2025)" value={anneeScolaire} onChange={e => setAnneeScolaire(e.target.value)} required />
          <button className="bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700" type="submit">
            Enregistrer
          </button>
        </form>
      )}

      <h2 className="text-xl font-bold text-gray-700 mb-4">📖 Années en cours</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {anneesActives.length === 0 && (
          <p className="text-gray-400">Aucune année active.</p>
        )}
        {anneesActives.map(annee => (
          <div key={annee.id} className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-xl font-bold text-indigo-700">{annee.nom}</h2>
            <p className="text-gray-500 text-sm">{annee.anneeScolaire}</p>
            <div className="flex gap-2 mt-4 flex-wrap">
              <button
                onClick={() => navigate(`/annees/${annee.id}/semestres`)}
                className="bg-indigo-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-indigo-600"
              >
                Ouvrir
              </button>
              <button
                onClick={() => handleArchiver(annee.id)}
                className="bg-yellow-400 text-white px-3 py-1 rounded-lg text-sm hover:bg-yellow-500"
              >
                📦 Archiver
              </button>
              <button
                onClick={() => handleSupprimer(annee.id)}
                className="bg-red-400 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-500"
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-500">📦 Années archivées</h2>
        <button
          onClick={() => setAfficherArchives(!afficherArchives)}
          className="text-sm text-indigo-500 underline"
        >
          {afficherArchives ? 'Masquer' : 'Afficher'}
        </button>
      </div>

      {afficherArchives && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {anneesArchivees.length === 0 && (
            <p className="text-gray-400">Aucune année archivée.</p>
          )}
          {anneesArchivees.map(annee => (
            <div key={annee.id} className="bg-gray-50 p-6 rounded-xl shadow border border-gray-200">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold text-gray-500">{annee.nom}</h2>
                <span className="text-xs bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full">Archivée</span>
              </div>
              <p className="text-gray-400 text-sm">{annee.anneeScolaire}</p>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => navigate(`/annees/${annee.id}/semestres`)}
                  className="bg-gray-400 text-white px-3 py-1 rounded-lg text-sm hover:bg-gray-500"
                >
                  Consulter
                </button>
                <button
                  onClick={() => handleDesarchiver(annee.id)}
                  className="bg-indigo-400 text-white px-3 py-1 rounded-lg text-sm hover:bg-indigo-500"
                >
                  Désarchiver
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AnneesPage