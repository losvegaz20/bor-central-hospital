"use client";

import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import Navbar from "../../components/layout/Navbar";
import "../../styles/laboratory.css";

import { db } from "../../lib/firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  query,
  where,
} from "firebase/firestore";

export default function LaboratoryPage() {
  const [completedTests, setCompletedTests] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(true);

  // =========================
  // REALTIME LAB PAYMENTS
  // =========================
  useEffect(() => {
    const q = query(collection(db, "labPayments"));

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((d) => ({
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
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // =========================
  // SUBMIT RESULT
  // =========================
  const completeTest = async () => {
    if (!selectedPatient || !result.trim()) return;

    try {
      if (!selectedPatient.paymentId) return;

      // 1. Save lab result
      await addDoc(collection(db, "labtests"), {
        patientName: selectedPatient.name,
        test: selectedPatient.test,
        notes: result,
        status: "Ready",
        createdAt: serverTimestamp(),
      });

      // 2. Update payment status
      await updateDoc(doc(db, "labPayments", selectedPatient.paymentId), {
        status: "Ready",
        labResult: result,
      });

      // 3. Add to local UI history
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

      // 4. Remove from current list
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

            {/* LEFT: PENDING */}
            <div className="lab-card">
              <h2>Pending Laboratory Tests</h2>

              {loading ? (
                <p>Loading...</p>
              ) : patients.length === 0 ? (
                <p>No pending tests</p>
              ) : (
                patients.map((patient) => (
                  <div key={patient.paymentId} className="test-item">
                    <div>
                      <h4>{patient.name}</h4>
                      <p>{patient.test}</p>

                      <span
                        className={
                          patient.priority === "Urgent"
                            ? "urgent"
                            : "normal"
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

            {/* RIGHT: PROCESS */}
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

                  <button
                    className="submit-btn"
                    onClick={completeTest}
                  >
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