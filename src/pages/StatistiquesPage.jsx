import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { getAnnees } from '../services/anneesService'
import { getSemestres } from '../services/semestresService'
import { getUE } from '../services/ueService'
import { getMatieres } from '../services/matieresService'
import { calculMoyenneUE, calculMoyenneSemestre, couleurNote, badgeMoyenne } from '../utils/calculs'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, BarChart, Bar, Legend } from 'recharts'

function StatistiquesPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [donneesSemestres, setDonneesSemestres] = useState([])
  const [donneesUE, setDonneesUE] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    setLoading(true)
    const annees = await getAnnees(currentUser.uid)
    const semData = []
    const ueData = []

    for (const annee of annees) {
      const semestres = await getSemestres(currentUser.uid, annee.id)
      for (const semestre of semestres) {
        const ues = await getUE(currentUser.uid, annee.id, semestre.id)
        const uesAvecMoyennes = await Promise.all(
          ues.map(async (ue) => {
            const matieres = await getMatieres(currentUser.uid, annee.id, semestre.id, ue.id)
            const moyenne = calculMoyenneUE(matieres)
            return { ...ue, moyenne }
          })
        )
        const moyenneSem = calculMoyenneSemestre(uesAvecMoyennes)
        semData.push({
          nom: `${annee.nom} - ${semestre.nom}`,
          moyenne: moyenneSem
        })

        for (const ue of uesAvecMoyennes) {
          if (ue.moyenne !== null) {
            ueData.push({
              nom: ue.nom,
              moyenne: ue.moyenne
            })
          }
        }
      }
    }

    setDonneesSemestres(semData)
    setDonneesUE(ueData.sort((a, b) => b.moyenne - a.moyenne))
    setLoading(false)
  }

  const meilleures = donneesUE.slice(0, 3)
  const faibles = [...donneesUE].sort((a, b) => a.moyenne - b.moyenne).slice(0, 3)

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-indigo-700">📊 Statistiques</h1>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
        >
          ← Retour
        </button>
      </div>

      {loading ? (
        <p className="text-indigo-600 text-xl font-semibold text-center">Chargement...</p>
      ) : (
        <div className="flex flex-col gap-6">

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-bold text-indigo-700 mb-4">📈 Évolution des moyennes par semestre</h2>
            {donneesSemestres.length === 0 ? (
              <p className="text-gray-400 text-center py-8">Pas encore de données</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={donneesSemestres}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nom" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 20]} />
                  <Tooltip />
                  <ReferenceLine y={10} stroke="red" strokeDasharray="3 3" label="10" />
                  <Line
                    type="monotone"
                    dataKey="moyenne"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ fill: '#6366f1', r: 6 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-bold text-indigo-700 mb-4">📊 Moyennes par UE</h2>
            {donneesUE.length === 0 ? (
              <p className="text-gray-400 text-center py-8">Pas encore de données</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={donneesUE}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nom" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 20]} />
                  <Tooltip />
                  <ReferenceLine y={10} stroke="red" strokeDasharray="3 3" />
                  <Bar dataKey="moyenne" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-bold text-green-600 mb-4">🏆 Points forts</h2>
              {meilleures.length === 0 ? (
                <p className="text-gray-400">Pas encore de données</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {meilleures.map((ue, i) => {
                    const badge = badgeMoyenne(ue.moyenne)
                    return (
                      <div key={i} className="flex justify-between items-center bg-green-50 rounded-lg p-3">
                        <span className="font-semibold text-gray-700">{ue.nom}</span>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold text-lg ${couleurNote(ue.moyenne)}`}>{ue.moyenne}</span>
                          <span className={`text-xs px-2 py-1 rounded-full ${badge.classe}`}>{badge.texte}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-bold text-red-500 mb-4">⚠️ À améliorer</h2>
              {faibles.length === 0 ? (
                <p className="text-gray-400">Pas encore de données</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {faibles.map((ue, i) => {
                    const badge = badgeMoyenne(ue.moyenne)
                    return (
                      <div key={i} className="flex justify-between items-center bg-red-50 rounded-lg p-3">
                        <span className="font-semibold text-gray-700">{ue.nom}</span>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold text-lg ${couleurNote(ue.moyenne)}`}>{ue.moyenne}</span>
                          <span className={`text-xs px-2 py-1 rounded-full ${badge.classe}`}>{badge.texte}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  )
}

export default StatistiquesPage