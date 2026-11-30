import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CasesPage from "./page";
import { I18nProvider } from "@/i18n/provider";

vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ decisions: [], total: 0, limit: 20, offset: 0 }), { status: 200, headers: { "Content-Type":"application/json" } })));

describe("CasesPage", () => {
  it("renders empty state", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><I18nProvider><CasesPage /></I18nProvider></QueryClientProvider>);
    expect(await screen.findByText(/No hay casos disponibles|No cases available/i)).toBeInTheDocument();
  });
});
