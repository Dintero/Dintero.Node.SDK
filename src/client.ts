import type { Client } from "openapi-fetch";
import createOpenApiFetchClient from "openapi-fetch";
import {
    createAuthMiddleware,
    createDefaultHeadersMiddleware,
    createVersionPrefixMiddleware,
    extractAccountId,
} from "./middleware.ts";
import type { CheckoutPaths, ClientOptions, CorePaths } from "./types";

export type DinteroClient = {
    checkout: Client<CheckoutPaths>;
    core: Client<CorePaths>;
    accountId: string;
};

export const createClient = (options: ClientOptions): DinteroClient => {
    const config: Required<ClientOptions> = {
        checkout: { baseUrl: "https://checkout.dintero.com" },
        core: { baseUrl: "https://api.dintero.com" },
        ...options,
    };

    const checkout = createOpenApiFetchClient<CheckoutPaths>(config.checkout);
    const core = createOpenApiFetchClient<CorePaths>(config.core);
    const accountId = extractAccountId(config.audience);

    const authMiddleware = createAuthMiddleware(config, core);
    const headersMiddleware = createDefaultHeadersMiddleware();
    const versionPrefixMiddleware = createVersionPrefixMiddleware();

    core.use(versionPrefixMiddleware, authMiddleware, headersMiddleware);
    checkout.use(versionPrefixMiddleware, authMiddleware, headersMiddleware);

    return { checkout, core, accountId };
};
