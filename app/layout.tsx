import type { Metadata } from "next";
import "./globals.css";
import { ToastContainer } from "@/components/Toast";
import SessionProvider from "@/components/SessionProvider";

export const metadata: Metadata = {
  title: "Palify",
  description: "India's social media platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <SessionProvider>
          {children}
        </SessionProvider>
        <ToastContainer />
      </body>
    </html>
  );
}
