import { isMockMode } from "@/lib/data/env";
import { mockApi } from "@/lib/data/mock-api";
import { realApi } from "@/lib/data/real-api";
import type { DataApi } from "@/lib/data/types";

/** Single typed data-access layer. Swap implementations via env. */
export const api: DataApi = isMockMode() ? mockApi : realApi;

export { isMockMode };
export type { DataApi } from "@/lib/data/types";
