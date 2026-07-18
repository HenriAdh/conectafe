import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { geocodeAddress } from "./geocoding.service";

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("geocodeAddress", () => {
  it("retorna lat/lng quando API responde OK", async () => {
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = "fake-key";

    mockFetch.mockResolvedValue({
      json: async () => ({
        status: "OK",
        results: [
          {
            geometry: { location: { lat: -23.5505, lng: -46.6333 } },
            formatted_address: "São Paulo, SP, Brasil",
          },
        ],
      }),
    });

    const result = await geocodeAddress("Av. Paulista, 1000", "São Paulo");
    expect(result).not.toBeNull();
    expect(result!.lat).toBeCloseTo(-23.5505);
    expect(result!.lng).toBeCloseTo(-46.6333);
    expect(result!.formattedAddress).toBe("São Paulo, SP, Brasil");
  });

  it("retorna null quando API retorna ZERO_RESULTS", async () => {
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = "fake-key";

    mockFetch.mockResolvedValue({
      json: async () => ({ status: "ZERO_RESULTS", results: [] }),
    });

    const result = await geocodeAddress("Endereço Inválido XYZ", "Cidade X");
    expect(result).toBeNull();
  });

  it("retorna null quando fetch falha", async () => {
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = "fake-key";

    mockFetch.mockRejectedValue(new Error("Network error"));
    const result = await geocodeAddress("Rua A", "Cidade");
    expect(result).toBeNull();
  });

  it("retorna null quando chave não está configurada", async () => {
    delete process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    const result = await geocodeAddress("Rua A", "Cidade");
    expect(result).toBeNull();
  });
});
