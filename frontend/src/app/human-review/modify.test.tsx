import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import HumanReviewPage from "./page";
import { I18nProvider } from "@/i18n/provider";

const pending = { decisions: [{ decision_id: "d1", case_id: "c1", domain: "logistics", action: "approve", lifecycle: "ai_proposed", confidence: 0.8 }], count: 1 };
const detail = { decision_id: "d1", case_id: "c1", domain: "logistics", action: "approve", lifecycle: "ai_proposed", confidence: 0.8, reason: "ok", evidence_summary: "ev", original_ai_proposal: { action: "approve", urgency: "MEDIUM", confidence: 0.8, reason: "ok" }, human_override: null };

beforeEach(() => {
  vi.restoreAllMocks();
  vi.stubGlobal("fetch", vi.fn(async (input: any) => {
    const url = String(input);
    if (url.includes("/hitl/pending")) return new Response(JSON.stringify(pending), { status: 200, headers: { "Content-Type":"application/json" } });
    if (url.includes("/hitl/d1")) return new Response(JSON.stringify(detail), { status: 200, headers: { "Content-Type":"application/json" } });
    return new Response(JSON.stringify({}), { status: 200, headers: { "Content-Type":"application/json" } });
  }));
});

function wrap() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><I18nProvider><HumanReviewPage /></I18nProvider></QueryClientProvider>);
}

describe("HumanReview modify", () => {
  it("opens modify form and shows comparison", async () => {
    wrap();
    const user = userEvent.setup();
    await screen.findByText("d1");
    await user.click(screen.getByText("d1"));
    await screen.findByRole("button", { name: /Modify|Modificar/i });
    await user.click(screen.getByRole("button", { name: /Modify|Modificar/i }));
    await waitFor(() => expect(screen.getByText(/Original vs modification|Original vs modificación/i)).toBeInTheDocument());
    expect(screen.getAllByText(/Reason|Motivo/i).length).toBeGreaterThan(0);
  });
});
