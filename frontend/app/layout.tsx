import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import Providers from "./providers";
import Script from "next/script";



export const metadata = {
  title: "Placement Prediction VPPOCE | Student Placement Prediction System",
  description:
    "Placement Prediction VPPOCE system built using Machine Learning. Predict placement probability, view trends, improvement recommendations, and interactive analytics dashboard.",
  keywords: [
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
    type: "website",
  }, verification: {
    google: "uy1sq5WoTzGlX2PSa44Z4t-bUjmx2TiEWpePq4jRbaM",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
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
    </ClerkProvider>
  );
}
