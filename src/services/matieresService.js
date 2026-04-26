import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { db } from './firebase'

export async function getMatieres(uid, anneeId, semestreId, ueId) {
  const snapshot = await getDocs(collection(db, 'users', uid, 'annees', anneeId, 'semestres', semestreId, 'ue', ueId, 'matieres'))
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export async function addMatiere(uid, anneeId, semestreId, ueId, data) {
  await addDoc(collection(db, 'users', uid, 'annees', anneeId, 'semestres', semestreId, 'ue', ueId, 'matieres'), data)
}

export async function updateMatiere(uid, anneeId, semestreId, ueId, matiereId, data) {
  await updateDoc(doc(db, 'users', uid, 'annees', anneeId, 'semestres', semestreId, 'ue', ueId, 'matieres', matiereId), data)
}

export async function deleteMatiere(uid, anneeId, semestreId, ueId, matiereId) {
  await deleteDoc(doc(db, 'users', uid, 'annees', anneeId, 'semestres', semestreId, 'ue', ueId, 'matieres', matiereId))
}