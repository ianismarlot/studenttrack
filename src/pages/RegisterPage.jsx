import { useState } from 'react'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../services/firebase'
import { useNavigate, Link } from 'react-router-dom'

function RegisterPage() {
  const [nom, setNom] = useState('')
  const [prenom, setPrenom] = useState('')
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setErreur('')

    if (motDePasse.length < 6) {
      setErreur('Le mot de passe doit contenir au moins 6 caractères')
      return
    }

    try {
      const resultat = await createUserWithEmailAndPassword(auth, email, motDePasse)
      const uid = resultat.user.uid

      await setDoc(doc(db, 'users', uid), {
        nom,
        prenom,
        email,
        universite: '',
        filiere: ''
      })

      navigate('/dashboard')
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setErreur('Cet email est déjà utilisé')
      } else {
        setErreur('Une erreur est survenue, réessaie')
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-indigo-700">Créer un compte</h1>

        {erreur && <p className="text-red-500 text-sm mb-4">{erreur}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input className="border p-3 rounded-lg" type="text" placeholder="Nom" value={nom} onChange={e => setNom(e.target.value)} required />
          <input className="border p-3 rounded-lg" type="text" placeholder="Prénom" value={prenom} onChange={e => setPrenom(e.target.value)} required />
          <input className="border p-3 rounded-lg" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input className="border p-3 rounded-lg" type="password" placeholder="Mot de passe (6 caractères min)" value={motDePasse} onChange={e => setMotDePasse(e.target.value)} required />

          <button className="bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700" type="submit">
            S'inscrire
          </button>
        </form>

        <p className="text-center text-sm mt-4">
          Déjà un compte ? <Link to="/login" className="text-indigo-600 font-semibold">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage