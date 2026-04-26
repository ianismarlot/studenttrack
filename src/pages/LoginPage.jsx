import { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../services/firebase'
import { useNavigate, Link } from 'react-router-dom'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setErreur('')

    try {
      await signInWithEmailAndPassword(auth, email, motDePasse)
      navigate('/dashboard')
    } catch {
      setErreur('Email ou mot de passe incorrect')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-indigo-700">Se connecter</h1>

        {erreur && <p className="text-red-500 text-sm mb-4">{erreur}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input className="border p-3 rounded-lg" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input className="border p-3 rounded-lg" type="password" placeholder="Mot de passe" value={motDePasse} onChange={e => setMotDePasse(e.target.value)} required />

          <button className="bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700" type="submit">
            Se connecter
          </button>
        </form>

        <p className="text-center text-sm mt-4">
          Pas encore de compte ? <Link to="/register" className="text-indigo-600 font-semibold">S'inscrire</Link>
        </p>
      </div>
    </div>
  )
}

export default LoginPage