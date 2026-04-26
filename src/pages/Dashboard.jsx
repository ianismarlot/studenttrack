import { signOut } from 'firebase/auth'
import { auth } from '../services/firebase'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import { getAnnees } from '../services/anneesService'
import { getSemestres } from '../services/semestresService'
import { getUE } from '../services/ueService'
import { getMatieres } from '../services/matieresService'
import { calculMoyenneUE, calculMoyenneSemestre, calculMoyenneAnnuelle, badgeMoyenne, couleurNote } from '../utils/calculs'

function Dashboard() {
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const [annees, setAnnees] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    setLoading(true)
    const anneesData = await getAnnees(currentUser.uid)

    const anneesAvecMoyennes = await Promise.all(
      anneesData.map(async (annee) => {
        const semestres = await getSemestres(currentUser.uid, annee.id)

        const semestresAvecMoyennes = await Promise.all(
          semestres.map(async (semestre) => {
            const ues = await getUE(currentUser.uid, annee.id, semestre.id)

            const uesAvecMoyennes = await Promise.all(
              ues.map(async (ue) => {
                const matieres = await getMatieres(currentUser.uid, annee.id, semestre.id, ue.id)
                const moyenne = calculMoyenneUE(matieres)
                return { ...ue, moyenne }
              })
            )

            const moyenne = calculMoyenneSemestre(uesAvecMoyennes)
            return { ...semestre, ues: uesAvecMoyennes, moyenne }
          })
        )

        const moyenne = calculMoyenneAnnuelle(semestresAvecMoyennes)
        return { ...annee, semestres: semestresAvecMoyennes, moyenne }
      })
    )

    setAnnees(anneesAvecMoyennes)
    setLoading(false)
  }

  async function handleDeconnexion() {
    await signOut(auth)
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-indigo-700">🎓 StudentTrack</h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/annees')}
            className="bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600"
          >
            📚 Mes Années
          </button>

          <button
            onClick={() => navigate('/profile')}
            className="bg-white text-indigo-700 border border-indigo-300 px-4 py-2 rounded-lg hover:bg-indigo-50"
          >
            👤 Profil
          </button>


          <button
            onClick={() => navigate('/statistiques')}
            className="bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600"
          >
            📊 Statistiques
          </button>

          <button
            onClick={() => navigate('/simulateur')}
            className="bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600"
          >
            🎮 Simulateur
          </button>


          <button
            onClick={() => navigate('/releve')}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
          >
            📄 Relevé PDF
          </button>


          <button
            onClick={handleDeconnexion}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
          >
            Se déconnecter
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p className="text-indigo-600 text-xl font-semibold">Chargement...</p>
        </div>
      ) : annees.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-12 text-center">
          <p className="text-gray-400 text-lg mb-4">Aucune année académique ajoutée.</p>
          <button
            onClick={() => navigate('/annees')}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
          >
            + Ajouter ma première année
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {annees.map(annee => {
            const badge = badgeMoyenne(annee.moyenne)
            return (
              <div key={annee.id} className="bg-white rounded-xl shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-indigo-700">{annee.nom}</h2>
                    <p className="text-gray-400 text-sm">{annee.anneeScolaire}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 mb-1">Moyenne annuelle</p>
                    <p className={`text-3xl font-bold ${couleurNote(annee.moyenne)}`}>
                      {annee.moyenne !== null ? annee.moyenne : '—'}
                    </p>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${badge.classe}`}>
                      {badge.texte}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {annee.semestres.map(semestre => {
                    const badgeSem = badgeMoyenne(semestre.moyenne)
                    return (
                      <div key={semestre.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-3">
                          <h3 className="font-bold text-indigo-600">{semestre.nom}</h3>
                          <div className="text-right">
                            <p className={`font-bold text-xl ${couleurNote(semestre.moyenne)}`}>
                              {semestre.moyenne !== null ? semestre.moyenne : '—'}
                            </p>
                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${badgeSem.classe}`}>
                              {badgeSem.texte}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          {semestre.ues.map(ue => (
                            <div key={ue.id} className="flex justify-between items-center bg-white rounded p-2 text-sm">
                              <div>
                                <span className="font-semibold text-gray-700">{ue.nom}</span>
                                <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${ue.type === 'majeure' ? 'bg-indigo-100 text-indigo-600' : 'bg-orange-100 text-orange-500'}`}>
                                  {ue.type}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className={`font-bold ${couleurNote(ue.moyenne)}`}>
                                  {ue.moyenne !== null ? ue.moyenne : '—'}
                                </span>
                                <span className="text-gray-400 text-xs ml-1">/20</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        <button
                          onClick={() => navigate(`/annees/${annee.id}/semestres/${semestre.id}/ue`)}
                          className="mt-3 w-full bg-indigo-50 text-indigo-600 py-1.5 rounded-lg text-sm hover:bg-indigo-100 font-semibold"
                        >
                          Voir les détails →
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Dashboard