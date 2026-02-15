import { createMockConvexApi } from "@refinder/mock-convex";
import { createConvexApi } from "./apiClient.convex";
import type { RefinderApi } from "@refinder/api-contract";

let api: RefinderApi | null = null;
const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
const useMockConvex = env.VITE_USE_MOCK_CONVEX !== "false";

export const getApi = (): RefinderApi => {
  if (!api) {
    api = useMockConvex ? createMockConvexApi() : createConvexApi();
  }
  return api;
};
