import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "SmartSignal-AI | Adaptive Traffic Signal Control",
  description:
    "A professional interactive showcase for SmartSignal-AI, an AI-powered adaptive traffic signal control system using SUMO, YOLO, TraCI, ASTA, Green Wave coordination, and emergency vehicle preemption."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.variable}>{children}</body>
    </html>
  );
}
