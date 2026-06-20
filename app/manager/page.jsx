"use client";

import { useState } from "react";
import "../../styles/manager.css";

export default function ManagerPage() {
  const [search, setSearch] = useState("");

  const [activities] = useState([
    "Patient John Deng registered",
    "Finance received SSP 5,000",
    "Artesunate stock updated",
    "Doctor completed consultation",
    "New patient admitted",
  ]);

  const [pendingPayments] = useState([
    {
      patient: "John Deng",
      bill: 5000,
      paid: 3000,
      balance: 2000,
    },
    {
      patient: "Mary Ajak",
      bill: 7000,
      paid: 5000,
      balance: 2000,
    },
  ]);

  const [lowStock] = useState([
    { drug: "Artesunate", stock: 40 },
    { drug: "Paracetamol", stock: 15 },
  ]);

  const [criticalAlerts] = useState([
    "Low oxygen supply in ward 2",
    "Emergency medicine stock running low",
  ]);

  const [departmentStats] = useState([
    { department: "Outpatient", patients: 320 },
    { department: "Pharmacy", patients: 210 },
    { department: "Lab", patients: 180 },
    { department: "Emergency", patients: 95 },
  ]);

  const [notices] = useState([
    "Staff meeting today at 3 PM",
    "New hospital policy update released",
    "Monthly audit starts next week",
  ]);

  return (
    <div className="manager-page">
      <h1>Manager Dashboard</h1>

      <p className="subtitle">Hospital overview and monitoring</p>

      {/* SEARCH */}
      <div className="manager-search">
        <input
          type="text"
          placeholder="Search activities, patients, medicines..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* STATS */}
      <div className="manager-stats">
        <div className="manager-card">
          <h4>Total Patients</h4>
          <h2>1,245</h2>
        </div>

        <div className="manager-card">
          <h4>Patients Today</h4>
          <h2>36</h2>
        </div>

        <div className="manager-card">
          <h4>Total Revenue</h4>
          <h2>SSP 2,450,000</h2>
        </div>

        <div className="manager-card">
          <h4>Pending Payments</h4>
          <h2>12</h2>
        </div>

        <div className="manager-card">
          <h4>Available Medicines</h4>
          <h2>185</h2>
        </div>

        <div className="manager-card">
          <h4>Low Stock Alerts</h4>
          <h2>{lowStock.length}</h2>
        </div>
      </div>

      {/* CRITICAL ALERTS */}
      <div className="section-card">
        <h2>Critical Alerts</h2>

        <div className="alerts-list">
          {criticalAlerts.map((alert, index) => (
            <div key={index} className="alert-item">
              ⚠️ {alert}
            </div>
          ))}
        </div>
      </div>

      {/* ACTIVITIES */}
      <div className="section-card">
        <h2>Recent Activities</h2>

        <div className="activity-list">
          {activities
            .filter((item) =>
              item.toLowerCase().includes(search.toLowerCase())
            )
            .map((item, index) => (
              <div key={index} className="activity-item">
                {item}
              </div>
            ))}
        </div>
      </div>

      {/* DEPARTMENTS */}
      <div className="section-card">
        <h2>Department Performance</h2>

        <div className="department-grid">
          {departmentStats.map((dept, index) => (
            <div key={index} className="department-card">
              <h3>{dept.department}</h3>
              <h2>{dept.patients}</h2>
              <p>Patients Served</p>
            </div>
          ))}
        </div>
      </div>

      {/* PAYMENTS */}
      <div className="section-card">
        <h2>Pending Payments</h2>

        <div className="table-wrapper">
          <table className="manager-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Total Bill</th>
                <th>Paid</th>
                <th>Balance</th>
              </tr>
            </thead>

            <tbody>
              {pendingPayments.map((payment, index) => (
                <tr key={index}>
                  <td>{payment.patient}</td>
                  <td>SSP {payment.bill}</td>
                  <td>SSP {payment.paid}</td>
                  <td>SSP {payment.balance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* LOW STOCK */}
      <div className="section-card">
        <h2>Low Stock Medicines</h2>

        <div className="stock-grid">
          {lowStock.map((drug, index) => (
            <div key={index} className="stock-card">
              <h3>{drug.drug}</h3>
              <p>Remaining: {drug.stock}</p>
            </div>
          ))}
        </div>
      </div>

      {/* NOTICES + ANALYTICS */}
      <div className="section-card">
        <h2>Revenue Analytics</h2>

        <div className="analytics-grid">
          <div className="analytics-card">
            <h4>Today</h4>
            <h2>SSP 120,000</h2>
          </div>

          <div className="analytics-card">
            <h4>This Week</h4>
            <h2>SSP 850,000</h2>
          </div>

          <div className="analytics-card">
            <h4>This Month</h4>
            <h2>SSP 2,450,000</h2>
          </div>
        </div>
      </div>

      {/* NOTICES */}
      <div className="section-card">
        <h2>Hospital Notices</h2>

        <div className="notice-list">
          {notices.map((notice, index) => (
            <div key={index} className="notice-item">
              {notice}
            </div>
          ))}
        </div>
      </div>

      {/* REPORTS */}
      <div className="section-card">
        <h2>Reports</h2>

        <div className="report-buttons">
          <button>Daily Report</button>
          <button>Weekly Report</button>
          <button>Monthly Report</button>
          <button>Export PDF</button>
        </div>
      </div>
    </div>
  );
}