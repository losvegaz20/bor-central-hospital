"use client";

import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import Navbar from "../../components/layout/Navbar";
import "../../styles/laboratory.css";
import { db } from "../../lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

export default function LaboratoryPage() {
  const [completedTests, setCompletedTests] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [result, setResult] = useState("");

  // =========================
  // LOAD LAB PAYMENTS
  // =========================
  useEffect(() => {
    const loadLabPayments = async () => {
      try {
        const snap = await getDocs(collection(db, "labPayments"));
        const data = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        const pendingTests = data
          .filter((p) => p.status === "Paid" || p.status === "Partial")
          .map((p) => ({
            paymentId: p.id,
            name: p.patientName || "Unknown",
            test: p.test || "Unknown Test",
            priority: p.remainingAmount > 0 ? "Urgent" : "Normal",
          }));

        setPatients(pendingTests);
      } catch (error) {
        console.error("Failed loading labPayments:", error);
      }
    };

    loadLabPayments();
  }, []);

  // =========================
  // SUBMIT RESULT
  // =========================
  const completeTest = async () => {
    if (!selectedPatient || !result.trim()) return;

    try {
      // Safety check
      if (!selectedPatient.paymentId) {
        console.error("Missing paymentId");
        return;
      }

      // 1. Save to labtests collection
      await addDoc(collection(db, "labtests"), {
        patientName: selectedPatient.name,
        test: selectedPatient.test,
        notes: result,
        status: "Ready",
        createdAt: serverTimestamp(),
      });

      // 2. Update labPayments -> Ready
      await updateDoc(doc(db, "labPayments", selectedPatient.paymentId), {
        status: "Ready",
        labResult: result,
      });

      // 3. Move to completed UI
      setCompletedTests((prev) => [
        {
          id: selectedPatient.paymentId,
          name: selectedPatient.name,
          test: selectedPatient.test,
          result,
          date: new Date().toLocaleDateString(),
        },
        ...prev,
      ]);

      // 4. Remove from pending list
      setPatients((prev) =>
        prev.filter((p) => p.paymentId !== selectedPatient.paymentId)
      );

      setSelectedPatient(null);
      setResult("");
    } catch (error) {
      console.error("Failed submitting lab result:", error);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="main-content">
        <Navbar title="Laboratory" />

        <div className="lab-page">
          {/* STATS */}
          <div className="lab-stats">
            <div className="lab-stat-card">
              <h4>Pending Tests</h4>
              <h2>{patients.length}</h2>
            </div>

            <div className="lab-stat-card">
              <h4>Completed</h4>
              <h2>{completedTests.length}</h2>
            </div>

            <div className="lab-stat-card">
              <h4>Urgent</h4>
              <h2>{patients.filter((p) => p.priority === "Urgent").length}</h2>
            </div>
          </div>

          <div className="lab-grid">
            {/* PENDING LIST */}
            <div className="lab-card">
              <h2>Pending Laboratory Tests</h2>

              {patients.length === 0 ? (
                <p>No pending tests</p>
              ) : (
                patients.map((patient) => (
                  <div key={patient.paymentId} className="test-item">
                    <div>
                      <h4>{patient.name}</h4>
                      <p>{patient.test}</p>
                      <span
                        className={
                          patient.priority === "Urgent" ? "urgent" : "normal"
                        }
                      >
                        {patient.priority}
                      </span>
                    </div>

                    <button
                      className="start-btn"
                      onClick={() => {
                        setSelectedPatient(patient);
                        setResult("");
                      }}
                    >
                      Open
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* PROCESSING */}
            <div className="lab-card">
              <h2>Test Processing</h2>

              {!selectedPatient ? (
                <p>Select patient</p>
              ) : (
                <>
                  <p>Patient: {selectedPatient.name}</p>
                  <p>Test: {selectedPatient.test}</p>

                  <textarea
                    placeholder="Enter laboratory result"
                    value={result}
                    onChange={(e) => setResult(e.target.value)}
                  />

                  <button className="submit-btn" onClick={completeTest}>
                    Submit Result
                  </button>
                </>
              )}
            </div>
          </div>

          {/* HISTORY */}
          <div className="lab-card history">
            <h2>Completed Tests</h2>

            {completedTests.length === 0 ? (
              <p>No completed tests</p>
            ) : (
              completedTests.map((item) => (
                <div key={item.id} className="history-item">
                  <h4>{item.name}</h4>
                  <p>{item.test}</p>
                  <p>Result: {item.result}</p>
                  <small>{item.date}</small>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}