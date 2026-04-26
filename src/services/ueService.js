import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore'
import { db } from './firebase'

export async function getUE(uid, anneeId, semestreId) {
  const snapshot = await getDocs(collection(db, 'users', uid, 'annees', anneeId, 'semestres', semestreId, 'ue'))
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export async function addUE(uid, anneeId, semestreId, data) {
  await addDoc(collection(db, 'users', uid, 'annees', anneeId, 'semestres', semestreId, 'ue'), data)
}

export async function deleteUE(uid, anneeId, semestreId, ueId) {
  await deleteDoc(doc(db, 'users', uid, 'annees', anneeId, 'semestres', semestreId, 'ue', ueId))
}