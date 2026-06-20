"use client";

import "../../styles/ConsultationForm.css";
import { useState, useEffect } from "react";
import { db } from "../../lib/firebase";
import { collection, addDoc, updateDoc, doc } from "firebase/firestore";

export default function ConsultationForm({ patient, labResults, onSave }) {
  const [form, setForm] = useState({
    symptoms: "",
    labrequest: "",
  });

  useEffect(() => {
    setForm({
      symptoms: "",
      labrequest: "",
    });
  }, [patient]);

  if (!patient) {
    return (
      <div className="doctor-card">
        <h2> Consultation Form </h2>
        <p> Select patient </p>
      </div>
    );
  }

  const patientLab = labResults.find((item) => item.id === patient.id);

  const handleSubmit = async () => {
    try {
      // 1. Save consultation
      await addDoc(collection(db, "consultations"), {
        patientId: patient.id,
        patientName: patient.name,
        symptoms: form.symptoms,
        labrequest: form.labrequest,
        createdAt: new Date(),
      });
  
      // 2. Create lab request automatically (if symptoms exist)
      if (form.symptoms || form.labrequest) {
        await addDoc(collection(db, "labRequests"), {
          patientId: patient.id,
          patientName: patient.name,
          status: "Pending",
          test: "Auto-generated from consultation",
          createdAt: new Date(),
        });
      }
  
      // 3. Update patient status in Firebase
      await updateDoc(doc(db, "patients", patient.id), {
        status: "Lab Pending",
      });
  
      // 4. Call parent (UI update)
      onSave({
        patientId: patient.id,
        patientName: patient.name,
        ...form,
      });
  
      // 5. Reset form
      setForm({
        symptoms: "",
        labrequest: "",
      });
  
    } catch (error) {
      console.error("Consultation save error:", error);
    }
  };
  return (
    <div className="doctor-card">
      <h2> Consultation Form </h2>
      <div className="patient-info">
        <p> Patient: {patient.name} </p>
        <p> ID: {patient.id} </p>
        <p> Age: {patient.age} </p>
      </div>

      {patientLab && (
        <div className="lab-results">
          <h3> Laboratory Results </h3>
          <p>
            <strong> Test: </strong> {patientLab.test}
          </p>
          <p>
            <strong> Result: </strong> {patientLab.result}
          </p>
          <p>
            <strong> Date: </strong> {patientLab.date}
          </p>
        </div>
      )}

      <input
        name="symptoms"
        placeholder="Symptoms"
        value={form.symptoms}
        onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
      />
      <input
        name="labrequest"
        placeholder="labrequest"
        value={form.labrequest}
        onChange={(e) => setForm({ ...form, labrequest: e.target.value })}
      />
      
      <button className="save-btn" onClick={handleSubmit}>
        Save Consultation
      </button>
    </div>
  );
}