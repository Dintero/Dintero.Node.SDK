import assert from "node:assert";
import { after, afterEach, before, describe, test } from "node:test";
import nock from "nock";
import { createClient } from "../src/client.ts";

before(() => nock.disableNetConnect());

afterEach(() => {
    const pending = nock.pendingMocks();
    nock.cleanAll();
    assert.deepStrictEqual(pending, []);
});

after(() => {
    nock.enableNetConnect();
    nock.restore();
});

const options = {
    clientId: "CLIENTID",
    clientSecret: "CLIENTSECRET",
    audience: "https://T12345678@api.dintero.com/v1/accounts/T12345678",
};

describe("client.checkout", () => {
    test("POST /sessions-profile", async () => {
        const rawData = { success: true };

        const requestBody = {
            url: { return_url: "https://example.com" },
            order: {
                amount: 1000,
                currency: "NOK",
                items: [
                    {
                        id: "item1",
                        line_id: "line1",
                        description: "Item 1",
                        amount: 1000,
                        quantity: 1,
                        vat_amount: 0,
                        vat: 0,
                        eligible_for_discount: false,
                    },
                ],
                partial_payment: false,
                merchant_reference: "ref123",
            },
            profile_id: "profile123",
        };

        nock("https://api.dintero.com")
            .post("/v1/accounts/T12345678/auth/token")
            .reply(200, {
                access_token: "eyJhbGci...t7P4",
                token_type: "Bearer",
                expires_in: 86400,
            });
        nock("https://checkout.dintero.com")
            .post("/v1/sessions-profile")
            .reply(200, rawData);

        const client = createClient(options);

        const { data, error, response } = await client.checkout.POST(
            "/sessions-profile",
            {
                body: requestBody,
            },
        );

        assert.strictEqual(error, undefined);
        assert.deepStrictEqual(data, rawData);
        assert.strictEqual(response.status, 200);
    });
});

describe("client.core", () => {
    test("client auth error", async () => {
        nock("https://api.dintero.com")
            .post("/v1/accounts/T12345678/auth/token")
            .reply(403, { error: { errors: [], message: "FORBIDDEN" } });

        const client = createClient(options);
        await assert.rejects(
            client.core.GET("/accounts/{aid}/settlements", {
                params: {
                    path: { aid: "T12345678" },
                },
            }),
            /Failed to fetch access token:/,
        );
    });

    test("client bad request", async () => {
        nock("https://api.dintero.com")
            .post("/v1/accounts/T12345678/auth/token")
            .reply(200, {
                access_token: "eyJhbGci...t7P4",
                token_type: "Bearer",
                expires_in: 86400,
            });
        nock("https://api.dintero.com")
            .get("/v1/accounts/T12345678/settlements")
            .reply(400, { error: { errors: [], message: "BAD_REQUEST" } });

        const client = createClient(options);
        const { data, error } = await client.core.GET(
            "/accounts/{aid}/settlements",
            {
                params: { path: { aid: "T12345678" } },
                query: { limit: 1_000_000 },
            },
        );

        assert.deepStrictEqual(error, {
            error: { errors: [], message: "BAD_REQUEST" },
        });
        assert.strictEqual(data, undefined);
    });

    test("GET /accounts/{aid}/settlements", async () => {
        const rawData = { test: { data: "foo" } };

        nock("https://api.dintero.com")
            .post("/v1/accounts/T12345678/auth/token")
            .reply(200, {
                access_token: "eyJhbGci...t7P4",
                token_type: "Bearer",
                expires_in: 86400,
            });
        nock("https://api.dintero.com")
            .get("/v1/accounts/T12345678/settlements")
            .reply(200, rawData);

        const client = createClient(options);

        const { data, error } = await client.core.GET(
            "/accounts/{aid}/settlements",
            {
                params: { path: { aid: "T12345678" } },
            },
        );

        assert.strictEqual(error, undefined);
        assert.deepStrictEqual(data, rawData);
    });
});
