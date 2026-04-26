import { useState, useEffect } from 'react'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '../services/firebase'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
// Mot de passe de Kouakou Isaac : 12345678 
function ProfilePage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [nom, setNom] = useState('')
  const [prenom, setPrenom] = useState('')
  const [universite, setUniversite] = useState('')
  const [filiere, setFiliere] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function chargerProfil() {
      const docRef = doc(db, 'users', currentUser.uid)
      const docSnap = await getDoc(docRef)
      if (docSnap.exists()) {
        const data = docSnap.data()
        setNom(data.nom || '')
        setPrenom(data.prenom || '')
        setUniversite(data.universite || '')
        setFiliere(data.filiere || '')
      }
    }
    chargerProfil()
  }, [currentUser])

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        nom,
        prenom,
        universite,
        filiere
      })
      setMessage('Profil mis à jour avec succès !')
      setTimeout(() => setMessage(''), 3000)
    } catch {
      setMessage('Une erreur est survenue')
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-indigo-700">Mon Profil</h1>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600"
        >
          Retour au Dashboard
        </button>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md mx-auto">
        {message && <p className="text-green-500 text-sm mb-4 font-semibold">{message}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input className="border p-3 rounded-lg" type="text" placeholder="Nom" value={nom} onChange={e => setNom(e.target.value)} />
          <input className="border p-3 rounded-lg" type="text" placeholder="Prénom" value={prenom} onChange={e => setPrenom(e.target.value)} />
          <input className="border p-3 rounded-lg" type="text" placeholder="Université" value={universite} onChange={e => setUniversite(e.target.value)} />
          <input className="border p-3 rounded-lg" type="text" placeholder="Filière" value={filiere} onChange={e => setFiliere(e.target.value)} />

          <button className="bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700" type="submit">
            Sauvegarder
          </button>
        </form>
      </div>
    </div>
  )
}

export default ProfilePage