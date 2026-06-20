import "./globals.css";

export const metadata = {
  title: "Bor Central Hospital",
  description: "Hospital Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}