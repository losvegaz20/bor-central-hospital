"use client";

import { useEffect, useState } from "react";
import "../../styles/doctor.css";
import { db } from "../../lib/firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  serverTimestamp,
  updateDoc,
  doc,
  query,
  where,
} from "firebase/firestore";

export default function LabRequest() {
  const [labTests, setLabTests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedPatient, setSelectedPatient] = useState(null);

  const [prescription, setPrescription] = useState("");
  const [doctorNotes, setDoctorNotes] = useState("");

  useEffect(() => {
    const readyTestsQuery = query(
      collection(db, "labtests"),
      where("status", "==", "Ready")
    );

    const unsub = onSnapshot(
      readyTestsQuery,
      (snapshot) => {
        const data = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        setLabTests(data);
        setLoading(false);
      },
      (error) => {
        console.error("Failed loading lab tests:", error);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const saveTreatment = async () => {
    if (!selectedPatient) return;

    if (!prescription.trim()) {
      alert("Please enter a prescription.");
      return;
    }

    try {
      // Save treatment record
      await addDoc(collection(db, "treatment"), {
        patientName: selectedPatient.patientName,
        test: selectedPatient.test,
        labNotes: selectedPatient.notes,
        prescription,
        doctorNotes,
        status: "Pending",
        createdAt: serverTimestamp(),
      });

      // Update lab test status to Completed
      await updateDoc(
        doc(db, "labtests", selectedPatient.id),
        {
          status: "Completed",
        }
      );

      // Clear form
      setSelectedPatient(null);
      setPrescription("");
      setDoctorNotes("");

      alert("Treatment saved successfully.");
    } catch (error) {
      console.error("Failed saving treatment:", error);
      alert("Failed saving treatment.");
    }
  };

  return (
    <div className="lab-request-container">
      {/* LAB TEST RESULTS CARD */}
      <div className="doctor-card">
        <div className="section-header">
          <h2>Lab Test Results</h2>

          <span>
            Total: {labTests.length}
          </span>
        </div>

        {loading ? (
          <p>Loading lab tests...</p>
        ) : labTests.length === 0 ? (
          <p>No ready lab tests available.</p>
        ) : (
          <div className="queue-list">
            {labTests.map((test) => (
              <div
                key={test.id}
                className="queue-item"
              >
                <div>
                  <h4>{test.patientName}</h4>

                  <p>
                    Test: {test.test}
                  </p>

                  <p>
                    Notes: {test.notes}
                  </p>
                </div>

                <button
                  className="open-case-btn"
                  onClick={() => {
                    setSelectedPatient(test);
                    setPrescription("");
                    setDoctorNotes("");
                  }}
                >
                  Open Case
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PATIENT CASE CARD */}
      <div className="doctor-card">
        <h2>Patient Case</h2>

        {!selectedPatient ? (
          <p>Select a patient to open case.</p>
        ) : (
          <>
            <p>
              <strong>Patient:</strong>{" "}
              {selectedPatient.patientName}
            </p>

            <p>
              <strong>Test:</strong>{" "}
              {selectedPatient.test}
            </p>

            <p>
              <strong>Lab Result:</strong>{" "}
              {selectedPatient.notes}
            </p>

            <div className="lab-input-section">
              <label>
                Prescription
              </label>

              <textarea
                className="fixed-textarea"
                value={prescription}
                onChange={(e) =>
                  setPrescription(e.target.value)
                }
                placeholder="Write prescription..."
              />

              <label>
                Doctor Notes
              </label>

              <textarea
                className="fixed-textarea"
                value={doctorNotes}
                onChange={(e) =>
                  setDoctorNotes(e.target.value)
                }
                placeholder="Write additional notes..."
              />

              <button
                className="submit-btn"
                onClick={saveTreatment}
              >
                Save
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}