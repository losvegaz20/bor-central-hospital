"use client";

import { useEffect, useState } from "react";

export default function Navbar({ title }) {
  const [date, setDate] = useState("");

  useEffect(() => {
    setDate(new Date().toLocaleDateString("en-GB"));
  }, []);

  return (
    <header className="navbar">
      <h2>{title}</h2>
      <p>{date}</p>
    </header>
  );
}