import axios from "axios";
import { auth } from "@/lib/firebase";

const api = axios.create({
  // Fallback to local backend if env var is missing to avoid silent 404s
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});

// Add Firebase token to all requests
api.interceptors.request.use(
  async (config) => {
    let token = null;

    if (typeof window !== "undefined") {
      const currentUser = auth.currentUser;
      token = currentUser
        ? await currentUser.getIdToken()
        : localStorage.getItem("firebaseToken");

      if (token) {
        localStorage.setItem("firebaseToken", token);
      }
    }

    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 🔹 ADD CACHE PREVENTION HEADERS for prediction-related endpoints
    if (config.url?.includes("/predict")) {
      config.headers["Cache-Control"] = "no-cache, no-store, must-revalidate";
      config.headers["Pragma"] = "no-cache";
      config.headers["Expires"] = "0";
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 responses (token expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to sign-in
      if (typeof window !== "undefined") {
        localStorage.removeItem("firebaseToken");
        window.location.href = "/sign-in";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
