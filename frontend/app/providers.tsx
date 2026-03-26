"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { AuthProvider } from "@/context/AuthContext";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  // Suppress benign Chrome extension errors
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      // Suppress "Could not establish connection" errors from extensions
      if (event.message?.includes("Could not establish connection")) {
        event.preventDefault();
        return true;
      }
    };

    // Add error listener
    window.addEventListener("error", handleError as EventListener);
    
    return () => {
      window.removeEventListener("error", handleError as EventListener);
    };
  }, []);

  return (
    <AuthProvider>
      <Provider store={store}>{children}</Provider>
    </AuthProvider>
  );
}
