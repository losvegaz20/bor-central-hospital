"use client";
import "../../styles/DoctorStats.css";

export default function DoctorStats({
  totalPatients,
  waitingPatients,
  completedPatients,
  emergencyPatients,
}) {
  return (
    <div className="doctor-stats">
      <div className="doctor-stat-card">
        <h4>Total Patients</h4>
        <h2>{totalPatients}</h2>
      </div>

      <div className="doctor-stat-card">
        <h4>Waiting Queue</h4>
        <h2>{waitingPatients}</h2>
      </div>

      <div className="doctor-stat-card">
        <h4>Completed</h4>
        <h2>{completedPatients}</h2>
      </div>

      <div className="doctor-stat-card">
        <h4>Emergency Cases</h4>
        <h2>{emergencyPatients}</h2>
      </div>
    </div>
  );
}