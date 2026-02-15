import type { RefinderApi } from "@refinder/api-contract";

export const createConvexApi = (): RefinderApi => {
  throw new Error(
    "Real Convex client is not configured yet. Point VITE_USE_MOCK_CONVEX=false and follow docs/CONVEX_CUTOVER.md"
  );
};
