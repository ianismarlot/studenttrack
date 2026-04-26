import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { db } from './firebase'

export async function getAnnees(uid) {
  const snapshot = await getDocs(collection(db, 'users', uid, 'annees'))
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export async function addAnnee(uid, data) {
  await addDoc(collection(db, 'users', uid, 'annees'), data)
}

export async function deleteAnnee(uid, anneeId) {
  await deleteDoc(doc(db, 'users', uid, 'annees', anneeId))
}

export async function archiverAnnee(uid, anneeId) {
  await updateDoc(doc(db, 'users', uid, 'annees', anneeId), { archived: true })
}

export async function desarchiverAnnee(uid, anneeId) {
  await updateDoc(doc(db, 'users', uid, 'annees', anneeId), { archived: false })
}