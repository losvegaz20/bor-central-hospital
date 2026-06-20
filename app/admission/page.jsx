"use client";

import { useState } from "react";
import "../../styles/admission.css";

export default function AdmissionPage() {
  const [search, setSearch] = useState("");
  const [showWizard, setShowWizard] = useState(false);
  const [step, setStep] = useState(1);

  const stepTitles = [
    "Patient Details",
    "Status Selection",
    "Ward Assignment",
    "Review & Confirm",
  ];
  const toggleTest = (test) => {
  const exists = selectedTests.find((t) => t.id === test.id);

  if (exists) {
    setSelectedTests(selectedTests.filter((t) => t.id !== test.id));
  } else {
    setSelectedTests([...selectedTests, test]);
  }
};

  const [activeAdmissions, setActiveAdmissions] = useState([
    {
      id: "ADM-001",
      name: "John Deng",
      condition: "Severe Malaria",
      status: "Critical",
      time: "2 hours ago",
      ward: "Emergency Ward",
    },
    {
      id: "ADM-002",
      name: "Mary Ajak",
      condition: "High Fever",
      status: "Stable",
      time: "5 hours ago",
      ward: "Female Ward",
    },
  ]);

  // NEW ADMISSION FORM STATE
  const [form, setForm] = useState({
    name: "",
    condition: "",
    ward: "",
    status: "Stable",
  });

  const filtered = activeAdmissions.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.id.toLowerCase().includes(search.toLowerCase()) ||
    p.ward.toLowerCase().includes(search.toLowerCase())
  );

  const criticalCount = activeAdmissions.filter(
    (p) => p.status === "Critical"
  ).length;

  const stableCount = activeAdmissions.filter(
    (p) => p.status === "Stable"
  ).length;

  const openWizard = () => {
    setShowWizard(true);
    setStep(1);
  };

  const closeWizard = () => {
    setShowWizard(false);
    setForm({
      name: "",
      condition: "",
      ward: "",
      status: "Stable",
    });
    setStep(1);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, 5));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const addAdmission = () => {
    if (!form.name || !form.condition || !form.ward) return;

    const newAdmission = {
      id: `ADM-${Date.now()}`,
      name: form.name,
      condition: form.condition,
      ward: form.ward,
      status: form.status,
      time: "Just now",
    };

    setActiveAdmissions([newAdmission, ...activeAdmissions]);
    closeWizard();
  };

  return (
    <div className="admission-page">

      {/* HEADER */}
      <div className="admission-header">
        <div>
          <h1>Admission System</h1>
          <p>Manage admissions, emergency cases, and workflow</p>
        </div>

        <div className="admission-actions">

          {/* NEW ADMISSION BUTTON (NOW NO LINK) */}
          <button className="primary-btn glow-btn" onClick={openWizard}>
            + New Admission
          </button>

          <button className="danger-btn">
            🌙 Night Mode
          </button>

        </div>
      </div>

      {/* SEARCH */}
      <div className="admission-search">
        <input
          type="text"
          placeholder="Search by patient, ID, or ward..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* STATS */}
      <div className="admission-stats">

        <div className="stat-card">
          <h4>Total Active Admissions</h4>
          <h2>{activeAdmissions.length}</h2>
        </div>

        <div className="stat-card">
          <h4>Critical Cases</h4>
          <h2>{criticalCount}</h2>
        </div>

        <div className="stat-card">
          <h4>Stable Patients</h4>
          <h2>{stableCount}</h2>
        </div>

      </div>

      {/* ACTIVE ADMISSIONS */}
      <div className="section-card">
        <h2>Active Admissions</h2>

        <div className="admission-list">
          {filtered.map((patient) => (
            <div key={patient.id} className="admission-card">

              <div className="admission-info">
                <h3>{patient.name}</h3>
                <p><b>ID:</b> {patient.id}</p>
                <p><b>Condition:</b> {patient.condition}</p>
                <p><b>Ward:</b> {patient.ward}</p>
                <p className="time">{patient.time}</p>
              </div>

              <div className="admission-status">

                <span
                  className={
                    patient.status === "Critical"
                      ? "status-critical"
                      : "status-stable"
                  }
                >
                  {patient.status}
                </span>

                <button className="view-btn">
                  View
                </button>

              </div>

            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="no-data">No admissions found</p>
        )}
      </div>

      {/* ========================= */}
      {/* 🔥 ADMISSION WIZARD MODAL */}
      {/* ========================= */}

      {showWizard && (
        <div className="modal-overlay">
          <div className="admission-wizard-card">

            <h2>New Admission</h2>
            <p>Step {step} of 4</p>

            {/* STEP 1 */}
            {step === 1 && (
              <>
                <h3>Patient Details</h3>

                <input
                  name="name"
                  placeholder="Patient Name"
                  value={form.name}
                  onChange={handleChange}
                />

                <input
                  name="condition"
                  placeholder="Condition"
                  value={form.condition}
                  onChange={handleChange}
                />
              </>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <>
                <h3>Status</h3>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option>Stable</option>
                  <option>Critical</option>
                </select>
              </>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <>
                <h3>Ward Assignment</h3>

                <select
                  name="ward"
                  value={form.ward}
                  onChange={handleChange}
                >
                  <option value="">Select Ward</option>
                  <option>Male Ward</option>
                  <option>Female Ward</option>
                  <option>Children Ward</option>
                  <option>Emergency Ward</option>
                </select>
              </>
            )}

            {/* STEP 4 - LAB TESTS */}
            {step === 4 && (
              <>
                <h3>Laboratory Tests</h3>
                <p>Select tests required for diagnosis</p>

                <div className="lab-grid-style">
                  {labTests.map((test) => {
                    const selected = selectedTests.some((t) => t.id === test.id);

                    return (
                      <div
                        key={test.id}
                        onClick={() => toggleTest(test)}
                        className={`lab-card ${selected ? "lab-selected" : ""}`}
                      >
                        <h4>{test.name}</h4>
                        <p>SSP {test.price.toLocaleString()}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="review-box" style={{ marginTop: "15px" }}>
                  <h4>Selected Tests</h4>

                  {selectedTests.length === 0 ? (
                    <p>No tests selected</p>
                  ) : (
                    selectedTests.map((t) => (
                      <p key={t.id}>✔ {t.name}</p>
                    ))
                  )}
                </div>
              </>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <>
                <h3>Review</h3>

                <div className="review-box">
                  <p><b>Name:</b> {form.name}</p>
                  <p><b>Condition:</b> {form.condition}</p>
                  <p><b>Status:</b> {form.status}</p>
                  <p><b>Ward:</b> {form.ward}</p>
                </div>
              </>
            )}

            {/* ACTIONS */}
            <div className="wizard-actions">

              {step > 1 && (
                <button onClick={prevStep} className="secondary-btn">
                  Back
                </button>
              )}

              {step < 4 ? (
                <button onClick={nextStep} className="primary-btn">
                  Next
                </button>
              ) : (
                <button onClick={addAdmission} className="primary-btn glow-btn">
                  Save Admission
                </button>
              )}

              <button onClick={closeWizard} className="danger-btn">
                Close
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}