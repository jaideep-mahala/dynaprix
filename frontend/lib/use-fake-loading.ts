"use client";

import { useEffect, useState } from "react";

/**
 * Returns true briefly after mount so chart areas can show a skeleton.
 * The state update happens asynchronously (inside a timeout), which keeps it
 * out of the render path.
 */
export function useFakeLoading(delay = 450): boolean {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), delay);
    return () => window.clearTimeout(timer);
  }, [delay]);

  return loading;
}
