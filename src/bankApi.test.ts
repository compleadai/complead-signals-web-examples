import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const calls: string[] = [];
let sessionId: string | null = "sess-1";

vi.mock("@complead/signals-web", () => ({
  Region: { DEFAULT: "DEFAULT", EU: "EU", SANDBOX: "SANDBOX" },
  CompleadSignals: {
    init: vi.fn(),
    setConsent: vi.fn(),
    flush: vi.fn(() => {
      calls.push("flush");
    }),
    logout: vi.fn(() => {
      calls.push("sdk-logout");
    }),
    getSessionId: vi.fn(() => sessionId),
  },
}));

import { login, signOut, signUp, transfer } from "./bankApi";

const fetchMock = vi.fn<typeof fetch>(async (url) => {
  calls.push(`fetch ${url}`);
  return new Response(JSON.stringify({ token: "t", customerNumber: "CUST-000001" }), { status: 200 });
});

beforeEach(() => {
  calls.length = 0;
  sessionId = "sess-1";
  fetchMock.mockClear();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function headersOf(call: number): Headers {
  const init = fetchMock.mock.calls[call][1]!;
  return new Headers(init.headers);
}

describe("bank api", () => {
  it("the session id goes with login and transfer", async () => {
    await login("ada", "pw");
    await transfer("t", { toIban: "DE00", toName: "Bob", amount: 10, currency: "EUR" });

    expect(headersOf(0).get("X-Session-Id")).toBe("sess-1");
    expect(headersOf(1).get("X-Session-Id")).toBe("sess-1");
    expect(headersOf(1).get("Authorization")).toBe("Bearer t");
  });

  it("no session id header when the SDK has none yet", async () => {
    sessionId = null;
    await login("ada", "pw");

    expect(headersOf(0).has("X-Session-Id")).toBe(false);
  });

  it("flush runs before login", async () => {
    await login("ada", "pw");

    expect(calls).toEqual(["flush", "fetch http://localhost:5000/login"]);
  });

  it("flush runs before sign-up and transfer", async () => {
    await signUp({ fullName: "Ada", username: "ada", password: "pw" });
    await transfer("t", { toIban: "DE00", toName: "Bob", amount: 10, currency: "EUR" });

    expect(calls).toEqual([
      "flush",
      "fetch http://localhost:5000/customers",
      "flush",
      "fetch http://localhost:5000/transfers",
    ]);
  });

  it("the SDK logout still runs when the bank logout fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network"));

    await expect(signOut("t")).rejects.toThrow("network");

    expect(calls).toEqual(["sdk-logout"]);
  });

  it("sign-out calls the bank logout before the SDK logout", async () => {
    await signOut("t");

    expect(calls).toEqual(["fetch http://localhost:5000/logout", "sdk-logout"]);
    expect(headersOf(0).get("Authorization")).toBe("Bearer t");
    expect(headersOf(0).get("X-Session-Id")).toBe("sess-1");
  });
});
