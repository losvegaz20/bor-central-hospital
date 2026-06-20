"use client";

import "../../styles/PatientQueue.css";

export default function PatientQueue({ patients, onSelectPatient }) {
  const queuePatients = [...patients]
    .filter((p) => p.status !== "Lab Pending")
    .sort((a, b) => {
      const priority = { Emergency: 1, Waiting: 2, Completed: 3 };
      return priority[a.status] - priority[b.status];
    });

  const getStatusClass = (status) => {
    switch (status) {
      case "Emergency":
        return "status-emergency";
      case "Waiting":
        return "status-waiting";
      case "Completed":
        return "status-completed";
      default:
        return "";
    }
  };

  return (
    <div className="doctor-card">
      <div className="section-header">
        <h2>Patient Queue</h2>

        <span>
          Queue: {queuePatients.length} | Total: {patients.length}
        </span>
      </div>

      {queuePatients.length === 0 ? (
        <p className="empty-state">No patients waiting.</p>
      ) : (
        <div className="queue-list">
          {queuePatients.map((patient) => (
            <div key={patient.id} className="queue-item">
              <div>
                <h4>{patient.name}</h4>
                <p>ID: {patient.id}</p>
                <p>Age: {patient.age}</p>

                <span className={`status-badge ${getStatusClass(patient.status)}`}>
                  {patient.status}
                </span>
              </div>

              <button
                className="open-case-btn"
                onClick={() => onSelectPatient(patient)}
              >
                Open Case
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}