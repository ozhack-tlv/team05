"use client";
import { useEffect } from "react";
import { bootAuth } from "@/lib/auth/client";

/** Mounted once in the root layout: restores the session and syncs progress. */
export function AuthBootstrap() {
  useEffect(() => {
    void bootAuth();
  }, []);
  return null;
}
