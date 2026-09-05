import "./globals.css";
import Providers from "./providers";
import Script from "next/script";



import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://student-placement-prediction-ten.vercel.app/"),
  title: {
    default: "Placement Prediction VPPOCE | Student Placement Prediction System",
    template: "%s | PVPPCOE Placement System",
  },
  description:
    "Placement Prediction PVPPCOE system built using Machine Learning. Predict placement probability, view trends, improvement recommendations, and interactive analytics dashboard.",
  keywords: [
    "Padmabhushan Vasantdada Patil College of Engineering",
    "Vasantdada Patil College of Engineering",
    "PVPPCOE",
    "VPPCOE",
    "PVPPCOE Mumbai",
    "VPPCOE Mumbai",
    "Vasantdada Patil Engineering College Mumbai",
    "Padmabhushan Vasantdada Patil College of Engineering Mumbai",
    "PVPPCOE Placement System",
    "PVPPCOE Placement Portal",
    "Student Placement Prediction System",
    "Placement Prediction System",
    "Machine Learning Placement Prediction",
    "ML-Based Placement Prediction",
    "College Placement Management System",
    "Student Employability System",
    "AI-Powered Placement Prediction",
    "placement prediction vppoce",
    "student placement prediction system",
    "VPPOCE placement predictor",
    "engineering placement ML project",
    "student placement analytics dashboard",
    "placement prediction pvppoce",
    "vppoce placement predictor",
    "student placement prediction ML model",
    "placement prediction dashboard VPPOCE",
    "vppoce student placement predictor",
    "Student Placement Prediction System VPPOCE",
    "ML-based placement prediction VPPOCE",
  ],
  authors: [{ name: "Aniket Vishwakarma" }],
  openGraph: {
    title: "Placement Prediction VPPOCE",
    description:
      "ML-based Student Placement Prediction System with dashboard, analytics, and personalized recommendations.",
    url: "https://student-placement-prediction-ten.vercel.app/",
    siteName: "PVPPCOE Placement Prediction",
    type: "website",
  }, 
  twitter: {
    card: "summary_large_image",
    title: "Placement Prediction VPPOCE",
    description: "ML-based Student Placement Prediction System with dashboard, analytics, and personalized recommendations.",
  },
  verification: {
    google: "uy1sq5WoTzGlX2PSa44Z4t-bUjmx2TiEWpePq4jRbaM",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900">
        <Providers>{children}</Providers>
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-41CY5EQ686"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-41CY5EQ686');
  `}
        </Script>
      </body>
    </html>
  );
}
