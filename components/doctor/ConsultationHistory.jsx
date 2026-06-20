"use client";
import "../../styles/ConsultationHistory.css";

export default function ConsultationHistory({ consultations }) {
  return (
    <div className="doctor-card consultation-history">
      <h2>Consultation History</h2>

      {consultations.length === 0 ? (
        <p className="empty-state">No consultations recorded yet.</p>
      ) : (
        <div className="history-list">
          {consultations.map((c, index) => (
            <div key={index} className="history-item">
              <div className="history-header">
                <h4>{c.patientName}</h4>
                <span>{c.date}</span>
              </div>

              <p>
                <strong>Symptoms:</strong> {c.symptoms}
              </p>
              <p>
                <strong>Lab Request</strong> {c.labrequest}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}