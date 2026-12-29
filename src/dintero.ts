import type { DinteroClient } from "./client";
import { createClient as create } from "./client.ts";
import type { ClientOptions } from "./types";

// Not a re-export: that would put "./client.ts" in the published .d.ts, which TypeScript 4 can't resolve.
export const createClient: (options: ClientOptions) => DinteroClient = create;

export type { CheckoutPaths, ClientOptions, CorePaths } from "./types";
export type { DinteroClient };
