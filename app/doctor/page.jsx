"use client";

import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import LabRequest from "../../components/doctor/LabRequest";
import Navbar from "../../components/layout/Navbar";
import DoctorStats from "../../components/doctor/DoctorStats";
import PatientQueue from "../../components/doctor/PatientQueue";
import ConsultationForm from "../../components/doctor/ConsultationForm";
import ConsultationHistory from "../../components/doctor/ConsultationHistory";

import { db } from "../../lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";

import "../../styles/doctor.css";

export default function DoctorPage() {
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [labResults, setLabResults] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [consultations, setConsultations] = useState([]);

  // ✅ REAL-TIME PATIENTS (FIX APPLIED HERE)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "patients"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        status: doc.data().status || "Waiting",
      }));

      setPatients(data);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Lab results (unchanged)
  useEffect(() => {
    const saved = localStorage.getItem("labResults");
    if (saved) {
      setLabResults(JSON.parse(saved));
    }
  }, []);

  const saveConsultation = (data) => {
    setConsultations((prev) => [
      {
        ...data,
        date: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);

    setPatients((prev) =>
      prev.map((p) =>
        p.id === data.patientId
          ? { ...p, status: "Completed" }
          : p
      )
    );

    setSelectedPatient(null);
  };

  if (loading) {
    return (
      <div className="dashboard-layout">
        <div className="main-content">
          <h2 style={{ padding: "30px" }}>Loading doctor data...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="main-content">
        <Navbar title="Doctor Dashboard" />

        <div className="doctor-page">

          <DoctorStats
            totalPatients={patients.length}
            waitingPatients={patients.filter((p) => p.status === "Waiting").length}
            completedPatients={consultations.length}
            emergencyPatients={patients.filter((p) => p.status === "Emergency").length}
          />

          <div className="doctor-grid">

            <div className="doctor-left">
              <PatientQueue
                patients={patients}
                onSelectPatient={setSelectedPatient}
              />
            </div>

            <div className="doctor-right">
              <ConsultationForm
                patient={selectedPatient}
                labResults={labResults}
                onSave={saveConsultation}
              />

              <LabRequest />
            </div>

          </div>

          <ConsultationHistory consultations={consultations} />

        </div>
      </div>
    </div>
  );
}