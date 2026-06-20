"use client";

import { useState } from "react";
import { createUser } from "@/lib/createUser";
import "@/styles/admin.css";

export default function CreateUserPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    username: "",
    role: "Doctor",
    fullName: "",
    phone: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const roles = [
    "Receptionist",
    "Doctor",
    "Pharmacy",
    "Lab Cashier",
    "Laboratory",
    "Finance"
  ];

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const result = await createUser(form);

    if (result.success) {
      setMessage("✅ User created successfully!");

      setForm({
        email: "",
        password: "",
        username: "",
        role: "Doctor",
        fullName: "",
        phone: ""
      });
    } else {
      setMessage("❌ " + result.message);
    }

    setLoading(false);
  };

  return (
    <div className="admin-page">
      <div className="admin-card">
        <h1>Create Hospital User</h1>

        <form onSubmit={handleSubmit}>

          <input
            name="fullName"
            placeholder="Full Name"
            value={form.fullName}
            onChange={handleChange}
            required
          />

          <input
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <input
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={handleChange}
          />

          <select
            name="role"
            value={form.role}
            onChange={handleChange}
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create User"}
          </button>

        </form>

        {message && <p className="msg">{message}</p>}
      </div>
    </div>
  );
}