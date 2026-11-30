"use client";
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{background:"#0f1722",color:"#e8edf4",fontFamily:"system-ui",padding:"40px"}}>
        <h2>Application error</h2>
        <p style={{color:"#9fb0c3"}}>A critical error occurred.</p>
        <button onClick={reset} style={{background:"#2ba7a0",color:"#0b141d",border:0,padding:"10px 16px",borderRadius:"8px",cursor:"pointer"}}>Retry</button>
      </body>
    </html>
  );
}
