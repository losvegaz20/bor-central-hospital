"use client";

export default function PatientSearch({ searchTerm, setSearchTerm }) {
  return (
    <div className="patient-search">
      <input
        type="text"
        placeholder="Search patient by name..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
    </div>
  );
}