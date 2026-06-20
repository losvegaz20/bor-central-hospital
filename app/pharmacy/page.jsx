"use client";

import { useEffect, useState } from "react";
import "../../styles/pharmacy.css";

import { db } from "../../lib/firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

export default function PharmacyPage() {
  const [paidTreatments, setPaidTreatments] = useState([]);
  const [allTreatments, setAllTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [prices, setPrices] = useState({});

  const handlePriceChange = (id, value) => {
    setPrices((prev) => ({
      ...prev,
      [id]: value,
    }));
  };
  
  const savePrice = async (id) => {
    try {
      const amount = Number(prices[id]);
  
      if (!amount || amount <= 0) {
        alert("Enter a valid amount");
        return;
      }
  
      await updateDoc(doc(db, "treatment", id), {
        treatmentCost: amount,
        updatedAt: serverTimestamp(),
      });
  
      alert("Amount saved successfully");
  
      setPrices((prev) => ({
        ...prev,
        [id]: "",
      }));
    } catch (error) {
      console.error("Error saving amount:", error);
      alert("Failed to save amount");
    }
  };

  const markAsCompleted = async (id) => {
    try {
      await updateDoc(doc(db, "treatment", id), {
        status: "Completed",
        completedAt: serverTimestamp(),
      });
  
      alert("Treatment marked as completed");
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update treatment");
    }
  };

  // =========================
  // FETCH ALL TREATMENTS (RIGHT CARD)
  // =========================
  // =========================
// FETCH ONLY PENDING TREATMENTS (RIGHT CARD)
// =========================
useEffect(() => {
  const q = query(
    collection(db, "treatment"),
    where("status", "==", "Pending")
  );

  const unsub = onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    setAllTreatments(data);
    setLoading(false);
  });

  return () => unsub();
}, []);

  // =========================
  // FETCH ONLY PAID (LEFT CARD)
  // =========================
  useEffect(() => {
    const q = query(
      collection(db, "treatment"),
      where("status", "==", "Paid")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setPaidTreatments(data);
    });

    return () => unsub();
  }, []);

  return (
    <div className="pharmacy-page">

      <h1>Pharmacy Dashboard</h1>
      <p className="subtitle">Treatment Overview</p>

      <div className="pharmacy-grid">

        {/* LEFT CARD - PAID ONLY */}
        <div className="pharmacy-card left-card">
          <div className="section-header">
            <h2>Paid Treatments</h2>
            <span>{paidTreatments.length}</span>
          </div>

          {loading ? (
              <p>Loading...</p>
            ) : paidTreatments.length === 0 ? (
              <p>No paid treatments</p>
            ) : (
              paidTreatments.map((t) => (
                <div key={t.id} className="mini-card">
                  <h3>{t.patientName}</h3>

                  <p>{t.prescription}</p>

                  <small>{t.doctorNotes}</small>

                  <button
                    className="complete-btn"
                    onClick={() => markAsCompleted(t.id)}
                  >
                    Completed
                  </button>
                </div>
              ))
            )}
        </div>

        {/* RIGHT CARD - PENDING TREATMENTS */}
        <div className="pharmacy-card right-card">
          <div className="section-header">
          <h2>Pending Treatments</h2>
            <span>{allTreatments.length}</span>
          </div>

          {loading ? (
            <p>Loading...</p>
          ) : allTreatments.length === 0 ? (
            <p>No treatments found</p>
          ) : (
            <div className="treatment-list">
              {allTreatments.map((t) => (
                <div key={t.id} className="treatment-card">

                  <h3>{t.patientName}</h3>

                  <div className="treatment-info">
                    <strong>Prescription</strong>
                    <p className="box">{t.prescription}</p>
                  </div>

                  <div className="treatment-info">
                    <strong>Doctor Notes</strong>
                    <p className="box">{t.doctorNotes}</p>
                  </div>

                  <div className="treatment-info">
                    <strong>Treatment Cost (SSP)</strong>

                    <input
                      type="number"
                      className="price-input"
                      placeholder="Enter treatment amount"
                      value={prices[t.id] || ""}
                      onChange={(e) =>
                        handlePriceChange(t.id, e.target.value)
                      }
                    />
                  </div>

                  <button
                    className="save-btn"
                    onClick={() => savePrice(t.id)}
                  >
                    Save Amount
                  </button>

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}