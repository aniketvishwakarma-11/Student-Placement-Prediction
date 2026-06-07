import { Metadata } from "next";
import HomeClient from "./home-client";

export const metadata: Metadata = {
  title: "Student Placement Prediction System for PVPPCOE",
  description: "AI Powered Placement Management System and ATS Resume Analyzer for Vasantdada Patil College of Engineering (PVPPCOE) students.",
  keywords: [
    "Student Placement Prediction System for PVPPCOE",
    "Placement Prediction Platform for Engineering Students",
    "AI Powered Placement Management System for Colleges",
    "PVPPCOE Student Placement Analytics Dashboard",
    "Vasantdada Patil College Placement Prediction System",
    "Resume Based Placement Prediction for Engineering Students",
    "PVPPCOE Career Readiness Assessment Platform",
    "AI Resume Analysis for PVPPCOE Students",
    "Engineering Student Placement Tracking Platform",
    "Campus Recruitment Management System for Colleges",
    "ATS Resume Analyzer",
    "AI-Powered ATS Resume Checker",
    "PVPPCOE placements",
    "PVPPCOE placement prediction"
  ],
};

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "PVPPCOE Placement Prediction System",
    "applicationCategory": "EducationalApplication",
    "operatingSystem": "Any",
    "description": "Machine Learning based placement prediction and ATS resume analysis system for PVPPCOE students.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "creator": {
      "@type": "Person",
      "name": "Aniket Vishwakarma"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient />
    </>
  );
}
