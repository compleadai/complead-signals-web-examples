import { CompleadSignals } from "@compleadai/signals-web";
import { endSession } from "./signals";

const baseUrl: string = import.meta.env.VITE_BANK_API_URL ?? "http://localhost:5000";

export interface ApiResult {
  status: number;
  body: any;
}

async function send(path: string, body?: unknown, token?: string): Promise<ApiResult> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  // The SDK has no session id until it has started; the bank API accepts requests without it.
  const sessionId = CompleadSignals.getSessionId();
  if (sessionId !== null) {
    headers["X-Session-Id"] = sessionId;
  }
  if (token !== undefined) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text === "" ? null : JSON.parse(text) };
}

// flush() sends the queue at once, without waiting; it is called right before each bank request.
export async function signUp(customer: {
  fullName: string;
  username: string;
  password: string;
  birthDate?: string;
  nationality?: string;
}): Promise<ApiResult> {
  CompleadSignals.flush();
  return send("/customers", customer);
}

export async function login(username: string, password: string): Promise<ApiResult> {
  CompleadSignals.flush();
  return send("/login", { username, password });
}

export async function transfer(
  token: string,
  payment: { toIban: string; toName: string; amount: number; currency: string },
): Promise<ApiResult> {
  CompleadSignals.flush();
  return send("/transfers", payment, token);
}

export async function signOut(token: string): Promise<void> {
  try {
    await send("/logout", undefined, token);
  } finally {
    endSession();
  }
}
