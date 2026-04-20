import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenHaul",
  description: "Truck-first local delivery and move marketplace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
