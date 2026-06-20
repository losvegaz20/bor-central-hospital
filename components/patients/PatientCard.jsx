"use client";

export default function PatientCard({
  patient,
  onView,
  onEdit,
}) {
  return (
    <div className="patient-card">
      <h3>{patient.name}</h3>

      <p>
        <strong>ID:</strong> {patient.id}
      </p>

      <p>
        <strong>Age:</strong> {patient.age}
      </p>

      <p>
        <strong>Gender:</strong> {patient.gender}
      </p>

      <div className="card-actions">
        <button
          className="view-btn"
          onClick={() => onView(patient)}
        >
          View
        </button>

        <button
          className="edit-btn"
          onClick={() => onEdit(patient)}
        >
          Edit
        </button>
      </div>
    </div>
  );
}