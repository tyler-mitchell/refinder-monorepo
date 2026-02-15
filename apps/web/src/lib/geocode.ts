import type { Address } from "@refinder/domain";

type CachedResult = {
  expiresAt: number;
  value: Address;
};

const CACHE_TTL_MS = 1000 * 60 * 60 * 24;
const geocodeCache = new Map<string, CachedResult>();

export const geocode = async (query: string): Promise<Address> => {
  const normalized = query.trim().toLowerCase();
  const cached = geocodeCache.get(normalized);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
      query
    )}`,
    {
      headers: {
        Accept: "application/json",
        "User-Agent": "refinder-v2-mock/1.0",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Geocoder unavailable");
  }

  const data = (await response.json()) as Array<{
    lat: string;
    lon: string;
    display_name: string;
    address?: { road?: string; city?: string; state?: string; postcode?: string; country?: string };
  }>;

  if (!data.length) {
    throw new Error("No location found");
  }

  const found = data[0];
  const address =
    (found.address?.road || "").replace(/[\s,]+$/, "") ||
    found.display_name.split(",")[0];
  const city = found.address?.city || found.address?.town || "";
  const state = found.address?.state || "";
  const postalCode = found.address?.postcode || "";
  const country = found.address?.country || "United States";
  const result: Address = {
    latitude: Number(found.lat),
    longitude: Number(found.lon),
    line1: address,
    city,
    state,
    postalCode,
    country,
    formatted: found.display_name,
  };

  geocodeCache.set(normalized, {
    value: result,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return result;
};
