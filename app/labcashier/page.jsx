"use client";

import { useState, useEffect } from "react";

import Sidebar from "../../components/layout/Sidebar";
import Navbar from "../../components/layout/Navbar";

import "../../styles/labcashier.css";

import { db } from "../../lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

export default function LabCashierPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const [payments, setPayments] = useState([]);

  const [selectedPatient, setSelectedPatient] = useState(null);

  const [paidAmount, setPaidAmount] = useState("");

  const [labPayments, setLabPayments] = useState([]);

  useEffect(() => {
    const loadPatients = async () => {
      try {
        const [
          labRequestsSnap,
          consultationsSnap,
          labFeeSnap,
        ] = await Promise.all([
          getDocs(collection(db, "labRequests")),
          getDocs(collection(db, "consultations")),
          getDocs(collection(db, "labfee")),
        ]);

        const labRequests = labRequestsSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        const consultations = consultationsSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        const labFees = labFeeSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        const pendingPatients = labRequests
          .filter((req) => req.status === "Pending")
          .map((req) => {
            const consultation = consultations.find(
              (c) => c.patientId === req.patientId
            );

            const requestedTest = consultation?.labrequest || "";

            const fee = labFees.find(
              (f) =>
                f.name?.trim().toLowerCase() ===
                requestedTest?.trim().toLowerCase()
            );

            return {
              id: req.patientId,
              labRequestId: req.id,
              name: req.patientName,
              status: req.status,
              test: requestedTest,
              amount: Number(fee?.price || 0),
            };
          });

        setPatients(pendingPatients);
      } catch (error) {
        console.error("Failed loading lab payments:", error);
      } finally {
        setLoading(false);
      }
    };

    const loadLabPayments = async () => {
      try {
        const snap = await getDocs(collection(db, "labPayments"));

        const data = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setLabPayments(data);
      } catch (err) {
        console.error("Failed loading labPayments:", err);
      }
    };

    loadPatients();
    loadLabPayments();
  }, []);

  const remaining = selectedPatient
    ? Math.max(selectedPatient.amount - (Number(paidAmount) || 0), 0)
    : 0;

  const processPayment = async () => {
    if (!selectedPatient || paidAmount === "") return;

    const paid = Number(paidAmount);
    const balance = Math.max(selectedPatient.amount - paid, 0);

    try {
      await addDoc(collection(db, "labPayments"), {
        labRequestId: selectedPatient.labRequestId,
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        test: selectedPatient.test,
        totalAmount: selectedPatient.amount,
        paidAmount: paid,
        remainingAmount: balance,
        status: "Paid",
        createdAt: serverTimestamp(),
      });

      await updateDoc(
        doc(db, "labRequests", selectedPatient.labRequestId),
        {
          status: "Paid",
        }
      );

      setPayments((prev) => [
        {
          name: selectedPatient.name,
          amount: selectedPatient.amount,
          paid,
          remaining: balance,
          date: new Date().toLocaleDateString(),
        },
        ...prev,
      ]);

      setPatients((prev) =>
        prev.filter((p) => p.labRequestId !== selectedPatient.labRequestId)
      );

      setSelectedPatient(null);
      setPaidAmount("");

      // refresh labPayments after payment
      const snap = await getDocs(collection(db, "labPayments"));
      const updated = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setLabPayments(updated);

    } catch (error) {
      console.error("Payment failed:", error);
    }
  };

  // =========================
  // 🔥 STATS FROM FIREBASE ONLY
  // =========================

  const revenue = labPayments.reduce(
    (sum, p) => sum + Number(p.paidAmount || 0),
    0
  );

  const debt = labPayments.reduce(
    (sum, p) => sum + Number(p.remainingAmount || 0),
    0
  );

  const expectedRevenue = labPayments.reduce(
    (sum, p) => sum + Number(p.totalAmount || 0),
    0
  );

  const fullyPaid = labPayments.filter(
    (p) => Number(p.remainingAmount || 0) === 0
  ).length;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="main-content">
        <Navbar title="Lab Cashier" />

        <div className="lab-page">

          <div className="lab-stats">
            <div className="lab-stat-card">
              <h4>Pending</h4>
              <h2>{patients.length}</h2>
            </div>

            <div className="lab-stat-card">
              <h4>Revenue</h4>
              <h2>SSP {revenue.toLocaleString()}</h2>
            </div>

            <div className="lab-stat-card debt">
              <h4>Outstanding Debt</h4>
              <h2>SSP {debt.toLocaleString()}</h2>
            </div>

            <div className="lab-stat-card expected">
              <h4>Expected Revenue</h4>
              <h2>SSP {expectedRevenue.toLocaleString()}</h2>
            </div>

            <div className="lab-stat-card success">
              <h4>Fully Paid</h4>
              <h2>{fullyPaid}</h2>
            </div>
          </div>

          <div className="lab-grid">

            <div className="lab-card">
              <h2>Pending Lab Payments</h2>

              {loading ? (
                <p>Loading pending payments...</p>
              ) : patients.length === 0 ? (
                <p>No pending payments.</p>
              ) : (
                patients.map((patient) => (
                  <div key={patient.labRequestId} className="payment-item">
                    <div>
                      <h4>{patient.name}</h4>
                      <p>Test: {patient.test}</p>
                      <p>Status: {patient.status}</p>
                      <p>Bill: SSP {patient.amount.toLocaleString()}</p>
                    </div>

                    <button
                      className="pay-btn"
                      onClick={() => {
                        setSelectedPatient(patient);
                        setPaidAmount("");
                      }}
                    >
                      Select
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="lab-card">
              <h2>Payment Processing</h2>

              {!selectedPatient ? (
                <p>Select patient</p>
              ) : (
                <>
                  <p>Patient: {selectedPatient.name}</p>
                  <p>Test: {selectedPatient.test}</p>
                  <p>Bill: SSP {selectedPatient.amount}</p>

                  <input
                    className="payment-input"
                    type="number"
                    value={paidAmount}
                    placeholder="Amount paid"
                    onChange={(e) => setPaidAmount(e.target.value)}
                  />

                  <div className="payment-summary">
                    <div>
                      Paid: <span>SSP {paidAmount || 0}</span>
                    </div>

                    <div>
                      Remaining:
                      <span className="remaining"> SSP {remaining}</span>
                    </div>
                  </div>

                  <button className="process-btn" onClick={processPayment}>
                    Confirm Payment
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="lab-card payment-history">
            <h2>Payment History</h2>

            {payments.map((payment, index) => (
              <div key={index} className="history-item">
                <h4>{payment.name}</h4>

                <p>Bill: SSP {payment.amount}</p>
                <p>Paid: SSP {payment.paid}</p>

                <p>
                  Remaining:
                  <span
                    className={
                      payment.remaining > 0 ? "debt-text" : "paid-text"
                    }
                  >
                    SSP {payment.remaining}
                  </span>
                </p>

                <small>{payment.date}</small>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}