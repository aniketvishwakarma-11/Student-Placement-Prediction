"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";

export function useNotifications() {
  const { getToken } = useFirebaseAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const token = await getToken({ template: "backend" });
      const res = await api.get("/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data?.data || []);
    } catch (err) {
      console.warn("Failed to load notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // Optionally, could add polling or SSE later
  }, []);

  return { notifications, loading, reloadNotifications: load };
}
