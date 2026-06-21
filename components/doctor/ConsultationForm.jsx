"use client";

import "../../styles/ConsultationForm.css";
import { useState, useEffect } from "react";
import { db } from "../../lib/firebase";
import { collection, addDoc, updateDoc, doc } from "firebase/firestore";

export default function ConsultationForm({ patient, labResults, onSave }) {
  const [form, setForm] = useState({
    symptoms: "",
    labrequest: [],
  });

  useEffect(() => {
    setForm({
      symptoms: "",
      labrequest: [],
    });
  }, [patient]);

  if (!patient) {
    return (
      <div className="doctor-card">
        <h2>Consultation Form</h2>
        <p>Select patient</p>
      </div>
    );
  }

  const LAB_TESTS = [
    "MRDT",
    "Widal",
    "Hpylon",
    "RBS",
    "Urine Analysis",
    "Stool Analysis",
    "Hb Level",
    "Blood Grouping",
    "ESR",
    "RF",
    "HCV",
    "HBV/HBsAg",
    "HCG Test",
    "ULSS",
  ];

  const patientLab = labResults.find((item) => item.id === patient.id);

  const toggleTest = (test) => {
    setForm((prev) => {
      const exists = prev.labrequest.includes(test);

      return {
        ...prev,
        labrequest: exists
          ? prev.labrequest.filter((t) => t !== test)
          : [...prev.labrequest, test],
      };
    });
  };

  const handleSubmit = async () => {
    try {
      await addDoc(collection(db, "consultations"), {
        patientId: patient.id,
        patientName: patient.name,
        symptoms: form.symptoms,
        labrequest: form.labrequest,
        createdAt: new Date(),
      });

      if (form.symptoms || form.labrequest.length > 0) {
        await addDoc(collection(db, "labRequests"), {
          patientId: patient.id,
          patientName: patient.name,
          status: "Pending",
          test: "Auto-generated from consultation",
          createdAt: new Date(),
        });
      }

      await updateDoc(doc(db, "patients", patient.id), {
        status: "Lab Pending",
      });

      onSave({
        patientId: patient.id,
        patientName: patient.name,
        ...form,
      });

      setForm({
        symptoms: "",
        labrequest: [],
      });
    } catch (error) {
      console.error("Consultation save error:", error);
    }
  };

  return (
    <div className="doctor-card">
      <h2>Consultation Form</h2>

      <div className="patient-info">
        <p>Patient: {patient.name}</p>
        <p>ID: {patient.id}</p>
        <p>Age: {patient.age}</p>
      </div>

      {patientLab && (
        <div className="lab-results">
          <h3>Laboratory Results</h3>
          <p><strong>Test:</strong> {patientLab.test}</p>
          <p><strong>Result:</strong> {patientLab.result}</p>
          <p><strong>Date:</strong> {patientLab.date}</p>
        </div>
      )}

      <input
        name="symptoms"
        placeholder="Symptoms"
        value={form.symptoms}
        onChange={(e) =>
          setForm({ ...form, symptoms: e.target.value })
        }
      />

      {/* ================= PILL BUTTONS ================= */}
      <div className="lab-section">
        <h4>Lab Requests</h4>

        <div className="pill-container">
          {LAB_TESTS.map((test) => {
            const selected = form.labrequest.includes(test);

            return (
              <button
                key={test}
                type="button"
                onClick={() => toggleTest(test)}
                className={`lab-pill ${selected ? "active" : ""}`}
              >
                {test}
              </button>
            );
          })}
        </div>
      </div>

      <button className="save-btn" onClick={handleSubmit}>
        Save Consultation
      </button>
    </div>
  );
}