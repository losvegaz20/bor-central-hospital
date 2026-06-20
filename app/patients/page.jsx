"use client"; // <--- Add this exact string at the very top!

import { useState, useEffect } from "react";
import { updatePatient, getPatients } from "../../services/patientService";

import Sidebar from "../../components/layout/Sidebar";
import Navbar from "../../components/layout/Navbar";
// ... the rest of your imports and code remain exactly the same

import PatientForm from "../../components/patients/PatientForm";
import PatientSearch from "../../components/patients/PatientSearch";
import PatientTable from "../../components/patients/PatientTable";
import PatientCard from "../../components/patients/PatientCard";

import "../../styles/patients.css";

export default function PatientsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const patientsPerPage = 5;

  const [patients, setPatients] = useState([]);
const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [editData, setEditData] = useState({
    name: "",
    age: "",
    gender: "",
    phone: "",
    address: "",
  });

  // Fix: Reset page to 1 whenever a user changes search filters
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);
  
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const data = await getPatients();
        setPatients(data);
      } catch (error) {
        console.error("Error loading patients:", error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchPatients();
  }, []);
  const filteredPatients = patients.filter((patient) =>
  (patient.name || "")
    .toLowerCase()
    .includes(searchTerm.toLowerCase())
);



  const lastPatient = currentPage * patientsPerPage;
  const firstPatient = lastPatient - patientsPerPage;
  const currentPatients = filteredPatients.slice(firstPatient, lastPatient);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / patientsPerPage));

  const handleView = (patient) => {
    setSelectedPatient(patient);
    setShowViewModal(true);
  };

  const handleEdit = (patient) => {
    setSelectedPatient(patient);
    setEditData({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      phone: patient.phone || "",
      address: patient.address || "",
    });
    setShowEditModal(true);
  };


  const savePatientChanges = async () => {
    try {
      const updatedData = {
        ...editData,
        age: Number(editData.age),
      };
  
      // 1. Update Firestore
      await updatePatient(selectedPatient.id, updatedData);
  
      // 2. Update local UI
      const updatedPatients = patients.map((patient) =>
        patient.id === selectedPatient.id
          ? { ...patient, ...updatedData }
          : patient
      );
  
      setPatients(updatedPatients);
  
      setShowEditModal(false);
      setSelectedPatient(null);
    } catch (error) {
      console.error("Error updating patient:", error);
      alert("Failed to update patient");
    }
  };
  if (loading) {
    return (
      <div className="dashboard-layout">
        <div className="main-content">
          <h2 style={{ padding: "30px" }}>
            Loading patients...
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="main-content">
        <Navbar title="Patients Management" />

        <div className="page-content">
          {/* Statistics Cards */}
          <div className="patient-stats">
            <div className="patient-stat-card">
              <h4>Total Patients</h4>
              <h2>{patients.length}</h2>
            </div>

            <div className="patient-stat-card">
              <h4>Male Patients</h4>
              <h2>{patients.filter((p) => p.gender === "Male").length}</h2>
            </div>

            <div className="patient-stat-card">
              <h4>Female Patients</h4>
              <h2>{patients.filter((p) => p.gender === "Female").length}</h2>
            </div>

            <div className="patient-stat-card">
              <h4>Search Results</h4>
              <h2>{filteredPatients.length}</h2>
            </div>
          </div>

          {/* Registration Form */}
          <PatientForm patients={patients} setPatients={setPatients} />

          {/* Search */}
          <PatientSearch searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

          <p className="patient-count">
            Showing {currentPatients.length} of {filteredPatients.length} patient(s)
          </p>

          {/* Desktop Table */}
          <div className="desktop-view">
          <PatientTable
            patients={currentPatients}
            onView={handleView}
            onEdit={handleEdit}
          />

            <div className="pagination">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>
                Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>
                Next
              </button>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="mobile-view">
            {currentPatients.map((patient) => (
              <PatientCard
              key={patient.id}
              patient={patient}
              onView={handleView}
              onEdit={handleEdit}
            />
            ))}

            <div className="pagination">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>
                Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>
                Next
              </button>
            </div>
          </div>

          {/* View Modal */}
          {showViewModal && selectedPatient && (
            <div className="modal-overlay">
              <div className="modal">
                <h2>Patient Details</h2>
                <p><strong>ID:</strong> {selectedPatient.id}</p>
                <p><strong>Name:</strong> {selectedPatient.name}</p>
                <p><strong>Age:</strong> {selectedPatient.age}</p>
                <p><strong>Gender:</strong> {selectedPatient.gender}</p>
                <p><strong>Phone:</strong> {selectedPatient.phone}</p>
                <p><strong>Address:</strong> {selectedPatient.address}</p>
                <button onClick={() => setShowViewModal(false)}>Close</button>
              </div>
            </div>
          )}

          {/* Edit Modal (Added markup) */}
          {showEditModal && selectedPatient && (
            <div className="modal-overlay">
              <div className="modal">
                <h2>Edit Patient Details</h2>
                <div className="form-group">
                  <label>Name:</label>
                  <input
                    type="text"
                    value={editData.name}
                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Age:</label>
                  <input
                    type="number"
                    value={editData.age}
                    onChange={(e) => setEditData({ ...editData, age: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Gender:</label>
                  <select
                    value={editData.gender}
                    onChange={(e) => setEditData({ ...editData, gender: e.target.value })}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Phone:</label>

                  <input
                    type="text"
                    value={editData.phone}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        phone: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Address:</label>

                  <input
                    type="text"
                    value={editData.address}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        address: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="modal-actions">
                  <button onClick={savePatientChanges}>Save Changes</button>
                  <button
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedPatient(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

