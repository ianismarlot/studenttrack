import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore'
import { db } from './firebase'

export async function getSemestres(uid, anneeId) {
  const snapshot = await getDocs(collection(db, 'users', uid, 'annees', anneeId, 'semestres'))
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export async function addSemestre(uid, anneeId, data) {
  await addDoc(collection(db, 'users', uid, 'annees', anneeId, 'semestres'), data)
}

export async function deleteSemestre(uid, anneeId, semestreId) {
  await deleteDoc(doc(db, 'users', uid, 'annees', anneeId, 'semestres', semestreId))
}