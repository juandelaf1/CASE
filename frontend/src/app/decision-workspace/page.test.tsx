import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import DecisionWorkspacePage from "./page";
import { I18nProvider } from "@/i18n/provider";

vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ domains: ["logistics"] }), { status: 200, headers: { "Content-Type": "application/json" } })));

function wrap(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><I18nProvider>{ui}</I18nProvider></QueryClientProvider>);
}

describe("DecisionWorkspacePage", () => {
  it("renders evaluate form", async () => {
    wrap(<DecisionWorkspacePage />);
    expect(await screen.findByText(/Decision Workspace|Espacio de decisión/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Evaluar caso|Evaluate case/i })).toBeInTheDocument();
  });
});
