"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const links = [
    { name: "Receptionist", path: "/patients" },
    { name: "Doctor", path: "/doctor" },
    { name: "Pharmacy", path: "/pharmacy" },
    { name: "Lab Cashier", path: "/labcashier" },
    { name: "Laboratory", path: "/laboratory" },
    { name: "Finance", path: "/finance" },
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        <h2>BCH</h2>
        <p>Hospital System</p>
      </div>

      <nav>
        {links.map((link) => (
          <Link
            key={link.path}
            href={link.path}
            className={pathname === link.path ? "nav-link active" : "nav-link"}
          >
            {link.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
}