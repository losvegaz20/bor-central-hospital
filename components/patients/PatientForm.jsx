"use client";

import { useState } from "react";
import { addPatient } from "../../services/patientService";

export default function PatientForm({ setPatients }) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  // NEW: success message state
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async () => {
    if (!name || !age || !phone) {
      setSuccessMessage("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);
      setSuccessMessage("");

      const newPatient = {
        name,
        age: Number(age),
        gender,
        phone,
        address,
      };

      const newPatientFromDb = await addPatient(newPatient);

      setPatients((prev) => [newPatientFromDb, ...prev]);

      setName("");
      setAge("");
      setGender("Male");
      setPhone("");
      setAddress("");

      // ✅ SUCCESS MESSAGE (no alert anymore)
      setSuccessMessage("Patient registered successfully");

      // auto-hide message after 3 seconds
      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);

    } catch (error) {
      console.error(error);
      setSuccessMessage("Failed to save patient");

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="patient-form">
      <h2>Register Patient</h2>

      <input
        placeholder="Patient Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="number"
        placeholder="Age"
        value={age}
        onChange={(e) => setAge(e.target.value)}
      />

      <select
        value={gender}
        onChange={(e) => setGender(e.target.value)}
      >
        <option value="Male">Male</option>
        <option value="Female">Female</option>
      </select>

      <input
        placeholder="Phone"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <input
        placeholder="Address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <button onClick={handleSubmit} disabled={loading}>
        {loading ? "Saving..." : "Add Patient"}
      </button>

      {/* ✅ SUCCESS MESSAGE BELOW FORM */}
      {successMessage && (
        <p className="form-message">
          {successMessage}
        </p>
      )}
    </div>
  );
}