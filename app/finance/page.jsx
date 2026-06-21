"use client";

import { useEffect, useState } from "react";
import "../../styles/finance.css";

import { db } from "../../lib/firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

export default function FinancePage() {
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [amountPaidMap, setAmountPaidMap] = useState({});

  // =========================
  // REALTIME FIRESTORE LISTENER
  // =========================
  useEffect(() => {
    const q = query(
      collection(db, "treatment"),
      where("status", "==", "Pending")
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter(
            (t) =>
              t.treatmentCost !== undefined &&
              t.treatmentCost !== null &&
              t.treatmentCost !== "" &&
              Number(t.treatmentCost) > 0
          );

        setPendingPayments(data);
        setLoading(false);
      },
      (error) => {
        console.error("Failed loading treatments:", error);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // =========================
  // INPUT HANDLER
  // =========================
  const handleChange = (id, value) => {
    setAmountPaidMap((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // =========================
  // CONFIRM PAYMENT
  // =========================
  const confirmPayment = async (t) => {
    const paid = Number(amountPaidMap[t.id]);

    if (!paid || paid <= 0) {
      alert("Enter valid amount");
      return;
    }

    if (paid > Number(t.treatmentCost)) {
      alert("Payment cannot exceed treatment cost");
      return;
    }

    try {
      await updateDoc(doc(db, "treatment", t.id), {
        amountPaid: paid,
        status: "Paid",
        paidAt: serverTimestamp(),
      });

      setAmountPaidMap((prev) => ({
        ...prev,
        [t.id]: "",
      }));

      alert("Payment confirmed successfully");
    } catch (error) {
      console.error("Error updating payment:", error);
      alert("Failed to confirm payment");
    }
  };

  // =========================
  // CALCULATIONS
  // =========================
  const revenue = pendingPayments.reduce(
    (sum, t) => sum + Number(t.treatmentCost || 0),
    0
  );

  const pendingCount = pendingPayments.length;

  const filtered = pendingPayments.filter((t) =>
    `${t.patientName} ${t.treatmentCost} ${t.prescription}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="finance-page">
      <h1>Finance Management</h1>
      <p className="subtitle">Manage hospital revenue and payments</p>

      {/* STATS */}
      <div className="finance-stats">
        <div className="finance-stat-card">
          <h4>Total Revenue (Pending)</h4>
          <h2>SSP {revenue.toLocaleString()}</h2>
        </div>

        <div className="finance-stat-card">
          <h4>Pending Payments</h4>
          <h2>{pendingCount}</h2>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="finance-grid">

        {/* LEFT: PAYMENTS */}
        <div className="finance-card">
          <h2>Pending Payments</h2>

          <input
            className="search-box"
            placeholder="Search patient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading ? (
            <p>Loading payments...</p>
          ) : filtered.length === 0 ? (
            <p>No pending payments</p>
          ) : (
            filtered.map((t) => (
              <div className="payment-item" key={t.id}>
                <div>
                  <h4>{t.patientName}</h4>

                  <p>
                    Treatment Cost: <b>SSP {t.treatmentCost}</b>
                  </p>

                  <p>
                    Prescription: {t.prescription}
                  </p>
                </div>

                <input
                  type="number"
                  placeholder="Amount Paid"
                  value={amountPaidMap[t.id] || ""}
                  onChange={(e) =>
                    handleChange(t.id, e.target.value)
                  }
                  className="pay-input"
                />

                <button
                  className="collect-btn"
                  onClick={() => confirmPayment(t)}
                >
                  Confirm Payment
                </button>
              </div>
            ))
          )}
        </div>

        {/* RIGHT: INFO */}
        <div className="finance-card">
          <h2>Transactions</h2>
          <p>No manual transactions available</p>
        </div>

      </div>
    </div>
  );
}