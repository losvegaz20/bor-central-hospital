import { db } from "../lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

const patientsRef = collection(db, "patients");

// Add Patient
export const addPatient = async (patientData) => {
  const docRef = await addDoc(patientsRef, {
    ...patientData,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...patientData,
  };
};

// Get Patients
export const getPatients = async () => {
  const snapshot = await getDocs(patientsRef);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

// Update Patient
export const updatePatient = async (id, data) => {
  const patientRef = doc(db, "patients", id);
  await updateDoc(patientRef, data);
};