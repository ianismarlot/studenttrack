import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { getAnnees } from '../services/anneesService'
import { getSemestres } from '../services/semestresService'
import { getUE } from '../services/ueService'
import { getMatieres } from '../services/matieresService'
import { calculMoyenneUE, calculMoyenneSemestre, calculMoyenneAnnuelle, badgeMoyenne } from '../utils/calculs'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../services/firebase'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

function ReleveNotesPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const releveRef = useRef()
  const [annees, setAnnees] = useState([])
  const [profil, setProfil] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    setLoading(true)
    const profilDoc = await getDoc(doc(db, 'users', currentUser.uid))
    setProfil(profilDoc.data())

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
                const moyenne = calculMoyenneUE(matieres)
                return { ...ue, matieres, moyenne }
              })
            )
            const moyenne = calculMoyenneSemestre(uesCompletes)
            return { ...semestre, ues: uesCompletes, moyenne }
          })
        )
        const moyenne = calculMoyenneAnnuelle(semestresComplets)
        return { ...annee, semestres: semestresComplets, moyenne }
      })
    )

    setAnnees(anneesCompletes)
    setLoading(false)
  }

  async function exporterPDF() {
  setGenerating(true)
  try {
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    let y = 15

    // Titre
    pdf.setFontSize(18)
    pdf.setTextColor(79, 70, 229)
    pdf.text('StudentTrack — Relevé de Notes', pageWidth / 2, y, { align: 'center' })
    y += 10

    // Infos étudiant
    pdf.setFontSize(12)
    pdf.setTextColor(50, 50, 50)
    pdf.text(`${profil?.prenom || ''} ${profil?.nom || ''}`, pageWidth / 2, y, { align: 'center' })
    y += 6
    pdf.setFontSize(10)
    pdf.setTextColor(100, 100, 100)
    pdf.text(`${profil?.universite || ''} — ${profil?.filiere || ''}`, pageWidth / 2, y, { align: 'center' })
    y += 5
    pdf.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, pageWidth / 2, y, { align: 'center' })
    y += 10

    for (const annee of annees) {
      // Vérifier espace restant
      if (y > 260) { pdf.addPage(); y = 15 }

      // Titre année
      pdf.setFillColor(238, 242, 255)
      pdf.rect(10, y - 5, pageWidth - 20, 12, 'F')
      pdf.setFontSize(13)
      pdf.setTextColor(79, 70, 229)
      pdf.text(`${annee.nom} — ${annee.anneeScolaire}`, 14, y + 3)
      pdf.text(`Moyenne : ${annee.moyenne ?? '—'}/20`, pageWidth - 14, y + 3, { align: 'right' })
      y += 14

      for (const semestre of annee.semestres) {
        if (y > 260) { pdf.addPage(); y = 15 }

        pdf.setFontSize(11)
        pdf.setTextColor(50, 50, 50)
        pdf.text(`${semestre.nom} — Moyenne : ${semestre.moyenne ?? '—'}/20`, 14, y)
        y += 7

        // En-tête tableau
        pdf.setFillColor(249, 250, 251)
        pdf.rect(10, y - 4, pageWidth - 20, 8, 'F')
        pdf.setFontSize(9)
        pdf.setTextColor(100, 100, 100)
        pdf.text('UE / Matière', 14, y)
        pdf.text('CC', 100, y, { align: 'center' })
        pdf.text('Examen', 130, y, { align: 'center' })
        pdf.text('Moyenne', 160, y, { align: 'center' })
        pdf.text('Crédits', 190, y, { align: 'center' })
        y += 7

        for (const ue of semestre.ues) {
          if (y > 260) { pdf.addPage(); y = 15 }

          pdf.setFontSize(10)
          pdf.setTextColor(79, 70, 229)
          pdf.text(`• ${ue.nom} (${ue.credits} crédits)`, 14, y)
          y += 6

          for (const matiere of ue.matieres) {
            if (y > 260) { pdf.addPage(); y = 15 }

            pdf.setFontSize(9)
            pdf.setTextColor(50, 50, 50)
            pdf.text(matiere.nom, 20, y)

            const cc = matiere.notesCC && matiere.notesCC.length > 0
              ? matiere.notesCC.join(', ')
              : '—'
            pdf.text(cc, 100, y, { align: 'center' })
            pdf.text(String(matiere.noteExamen ?? '—'), 130, y, { align: 'center' })

            const moy = matiere.moyenne ?? '—'
            if (matiere.moyenne !== null && matiere.moyenne !== undefined) {
              pdf.setTextColor(matiere.moyenne < 10 ? 239 : matiere.moyenne < 12 ? 249 : 34,
                matiere.moyenne < 10 ? 68 : matiere.moyenne < 12 ? 115 : 197,
                matiere.moyenne < 10 ? 68 : matiere.moyenne < 12 ? 22 : 94)
            }
            pdf.text(String(moy), 160, y, { align: 'center' })
            pdf.setTextColor(50, 50, 50)
            pdf.text(String(matiere.credits), 190, y, { align: 'center' })
            y += 6
          }

          // Ligne moyenne UE
          pdf.setFillColor(238, 242, 255)
          pdf.rect(10, y - 4, pageWidth - 20, 7, 'F')
          pdf.setFontSize(9)
          pdf.setTextColor(79, 70, 229)
          pdf.text('Moyenne UE :', 130, y, { align: 'right' })
          pdf.text(String(ue.moyenne ?? '—'), 160, y, { align: 'center' })
          y += 8
        }
        y += 4
      }
      y += 6
    }

    pdf.save(`releve_notes_${profil?.nom || 'etudiant'}.pdf`)
  } catch (e) {
    console.error(e)
    alert('Erreur lors de la génération du PDF')
  }
  setGenerating(false)
}

  function couleur(note) {
    if (note === null || note === undefined) return '#9ca3af'
    if (note < 10) return '#ef4444'
    if (note < 12) return '#f97316'
    return '#22c55e'
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-indigo-700">📄 Relevé de notes</h1>
        <div className="flex gap-3">
          <button
            onClick={exporterPDF}
            disabled={generating}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50"
          >
            {generating ? 'Génération...' : '⬇️ Télécharger PDF'}
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
          >
            ← Retour
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-indigo-600 text-xl text-center">Chargement...</p>
      ) : (
        <div ref={releveRef} className="bg-white rounded-xl shadow p-8 max-w-3xl mx-auto">
          <div className="border-b pb-6 mb-6">
            <h2 className="text-2xl font-bold text-indigo-700 text-center mb-2">
              🎓 StudentTrack — Relevé de Notes
            </h2>
            <div className="text-center text-gray-600">
              <p className="font-semibold text-lg">{profil?.prenom} {profil?.nom}</p>
              <p className="text-sm">{profil?.universite} — {profil?.filiere}</p>
              <p className="text-xs text-gray-400 mt-1">
                Généré le {new Date().toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>

          {annees.map(annee => {
            const badge = badgeMoyenne(annee.moyenne)
            return (
              <div key={annee.id} className="mb-8">
                <div className="flex justify-between items-center bg-indigo-50 rounded-lg p-3 mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-indigo-700">{annee.nom}</h3>
                    <p className="text-gray-400 text-sm">{annee.anneeScolaire}</p>
                  </div>
                  <div className="text-right">
                    <p style={{ color: couleur(annee.moyenne) }} className="text-2xl font-bold">
                      {annee.moyenne ?? '—'}
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${badge.classe}`}>
                      {badge.texte}
                    </span>
                  </div>
                </div>

                {annee.semestres.map(semestre => (
                  <div key={semestre.id} className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-bold text-gray-700">{semestre.nom}</h4>
                      <span style={{ color: couleur(semestre.moyenne) }} className="font-bold">
                        {semestre.moyenne ?? '—'} /20
                      </span>
                    </div>

                    <table className="w-full text-sm border rounded-lg overflow-hidden">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left p-2 text-gray-600">UE</th>
                          <th className="text-left p-2 text-gray-600">Matière</th>
                          <th className="text-center p-2 text-gray-600">CC</th>
                          <th className="text-center p-2 text-gray-600">Examen</th>
                          <th className="text-center p-2 text-gray-600">Moyenne</th>
                          <th className="text-center p-2 text-gray-600">Crédits</th>
                        </tr>
                      </thead>
                      <tbody>
                        {semestre.ues.map(ue => (
                          <>
                            {ue.matieres.map((matiere, i) => (
                              <tr key={matiere.id} className="border-t">
                                {i === 0 && (
                                  <td className="p-2 font-semibold text-indigo-600" rowSpan={ue.matieres.length}>
                                    {ue.nom}
                                    <br />
                                    <span className="text-xs text-gray-400">{ue.credits} crédits</span>
                                  </td>
                                )}
                                <td className="p-2">{matiere.nom}</td>
                                <td className="p-2 text-center text-gray-500">
                                  {matiere.notesCC && matiere.notesCC.length > 0
                                    ? matiere.notesCC.join(', ')
                                    : '—'}
                                </td>
                                <td className="p-2 text-center text-gray-500">
                                  {matiere.noteExamen ?? '—'}
                                </td>
                                <td className="p-2 text-center font-bold" style={{ color: couleur(matiere.moyenne) }}>
                                  {matiere.moyenne ?? '—'}
                                </td>
                                <td className="p-2 text-center text-gray-500">{matiere.credits}</td>
                              </tr>
                            ))}
                            <tr key={`moy-${ue.id}`} className="bg-indigo-50 font-bold">
                              <td colSpan={4} className="p-2 text-right text-indigo-700">Moyenne UE :</td>
                              <td className="p-2 text-center" style={{ color: couleur(ue.moyenne) }}>
                                {ue.moyenne ?? '—'}
                              </td>
                              <td></td>
                            </tr>
                          </>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ReleveNotesPage