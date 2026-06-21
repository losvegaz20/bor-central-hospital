"use client";

import { useState, useEffect } from "react";

import Sidebar from "../../components/layout/Sidebar";
import Navbar from "../../components/layout/Navbar";

import "../../styles/labcashier.css";

import { db } from "../../lib/firebase";
import {
  collection,
  onSnapshot,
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

  // =========================
  // REAL-TIME LAB REQUESTS (FIXED)
  // =========================
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "labRequests"), async (snapshot) => {
      const labRequests = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const consultationsSnap = await getDocs(collection(db, "consultations"));
      const labFeeSnap = await getDocs(collection(db, "labfee"));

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

          const requestedTests = consultation?.labrequest || [];

          const tests = Array.isArray(requestedTests)
            ? requestedTests
            : [requestedTests];

          const totalAmount = tests.reduce((sum, test) => {
            const fee = labFees.find(
              (f) =>
                f.name?.trim().toLowerCase() ===
                test?.trim().toLowerCase()
            );

            return sum + Number(fee?.price || 0);
          }, 0);

          return {
            id: req.patientId,
            labRequestId: req.id,
            name: req.patientName,
            status: req.status,
            test: tests,
            amount: totalAmount,
          };
        });

      setPatients(pendingPatients);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // =========================
  // REAL-TIME PAYMENTS
  // =========================
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "labPayments"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setLabPayments(data);
    });

    return () => unsub();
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

      setSelectedPatient(null);
      setPaidAmount("");
    } catch (error) {
      console.error("Payment failed:", error);
    }
  };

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
                <p>Loading...</p>
              ) : patients.length === 0 ? (
                <p>No pending payments</p>
              ) : (
                patients.map((patient) => (
                  <div key={patient.labRequestId} className="payment-item">
                    <div>
                      <h4>{patient.name}</h4>
                      <p>
                        Test:{" "}
                        {Array.isArray(patient.test)
                          ? patient.test.join(", ")
                          : patient.test}
                      </p>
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
                  <p>
                    Test:{" "}
                    {Array.isArray(selectedPatient.test)
                      ? selectedPatient.test.join(", ")
                      : selectedPatient.test}
                  </p>
                  <p>Bill: SSP {selectedPatient.amount}</p>

                  <input
                    className="payment-input"
                    type="number"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    placeholder="Amount paid"
                  />

                  <div className="payment-summary">
                    <div>
                      Paid: <span>SSP {paidAmount || 0}</span>
                    </div>

                    <div>
                      Remaining:
                      <span className="remaining">SSP {remaining}</span>
                    </div>
                  </div>

                  <button className="process-btn" onClick={processPayment}>
                    Confirm Payment
                  </button>
                </>
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}