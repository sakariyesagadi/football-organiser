import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Football Organiser",
  description: "Manage your weekly 5-a-side",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <header className="border-b bg-white px-6 py-4">
          <h1 className="text-xl font-semibold">Football Organiser</h1>
        </header>
        <main className="max-w-4xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
