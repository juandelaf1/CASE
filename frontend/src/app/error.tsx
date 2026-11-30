"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/primitives";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="py-16 text-center space-y-4">
      <h1 className="text-xl font-semibold text-critical">Something went wrong</h1>
      <p className="text-sm text-text-muted max-w-lg mx-auto">An unexpected error occurred. You can retry or return to overview.</p>
      <div className="flex justify-center gap-3"><Button onClick={reset}>Retry</Button><Button variant="secondary" onClick={() => window.location.href = "/overview"}>Overview</Button></div>
    </div>
  );
}
