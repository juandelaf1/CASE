import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import HumanReviewPage from "./page";
import { I18nProvider } from "@/i18n/provider";

const pending = { decisions: [{ decision_id: "d1", case_id: "c1", domain: "logistics", action: "approve", lifecycle: "ai_proposed", confidence: 0.8 }], count: 1 };
const detail = { decision_id: "d1", case_id: "c1", domain: "logistics", action: "approve", lifecycle: "ai_proposed", confidence: 0.8, reason: "ok", evidence_summary: "ev", original_ai_proposal: null, human_override: null };

function mockFetch(status = 200, body: any = {}) {
  return vi.fn(async (input: any) => {
    const url = String(input);
    if (url.includes("/hitl/pending")) return new Response(JSON.stringify(pending), { status: 200, headers: { "Content-Type":"application/json" } });
    if (url.includes("/hitl/d1/approve")) return new Response(JSON.stringify(status === 409 ? { error: { status: 409, code: "CONFLICT", message: "Concurrent HITL state change" } } : { status: "approved" }), { status, headers: { "Content-Type":"application/json" } });
    if (url.includes("/hitl/d1")) return new Response(JSON.stringify(detail), { status: 200, headers: { "Content-Type":"application/json" } });
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type":"application/json" } });
  });
}

function wrap() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><I18nProvider><HumanReviewPage /></I18nProvider></QueryClientProvider>);
}

describe("HumanReviewPage", () => {
  beforeEach(() => vi.restoreAllMocks());
  it("shows 409 conflict hint on action error", async () => {
    vi.stubGlobal("fetch", mockFetch(409));
    wrap();
    const user = userEvent.setup();
    await screen.findByText("d1");
    await user.click(screen.getByText("d1"));
    await screen.findByText(/Decision detail|Detalle de decisión/i);
    await user.click(screen.getByRole("button", { name: /^Approve$|^Aprobar$/i }));
    await user.click(screen.getByRole("button", { name: /Confirmar|Confirm/i }));
    await waitFor(() => expect(screen.getByText(/409/)).toBeInTheDocument());
    expect(screen.getByText(/conflicto|concurrentemente/i)).toBeInTheDocument();
  });
});
