# complead Signals web example

A small bank web page (sign-up, login, transfer, sign-out and a consent banner) that shows how to integrate the
[complead Signals web SDK](https://docs.complead.ai/signals-web/) (`@complead/signals-web` 1.1.0).

## What it shows

- `CompleadSignals.init` with a publishable key and a region (`SANDBOX` for `pk_test_` keys, `DEFAULT` or `EU` for live keys).
- `CompleadSignals.setConsent(granted)` from the consent banner.
- `CompleadSignals.flush()` right before sign-up, login and transfer. It sends the queue at once, without
  waiting for the result.
- The session id (`CompleadSignals.getSessionId()`) sent to the bank in an `X-Session-Id` header on every call. It
  can be `null` right after `init`, so it is read at request time and the header is left out when it is `null`.
  The header name is the bank's choice: this example sends the session id to its own bank API in `X-Session-Id`
  (the guide's sample uses another name).
- Sign-out: the bank's `POST /logout` first, then `CompleadSignals.logout()` (also when the bank call fails), which starts a new session id.

The page talks only to the bank's own API. It never calls the complead API and holds no OAuth credential; the only
key in the browser is the publishable Signals key. The server-side events (`login_success`, `account_created`, ...)
are sent by the bank's backend.

## Prerequisites

- Node.js 26 (LTS) and npm.
- One of the four example backends running (default `http://localhost:5000`): the Node, Java, Python or .NET
  backend of this example set. All four expose the same HTTP contract.
- A publishable Signals key (`pk_test_...`) with this page's origin (`http://localhost:5173` for `npm run dev`)
  listed under Web Origins in the complead dashboard. Without it the SDK stays off.

## Run

```
cp .env.example .env     # then set VITE_SIGNALS_KEY
npm ci
npm run dev
```

| Variable | Meaning |
|---|---|
| `VITE_BANK_API_URL` | Base URL of the bank backend. Default `http://localhost:5000`. |
| `VITE_SIGNALS_KEY` | Publishable Signals key, `pk_test_...` (sandbox) or `pk_live_...`. |
| `VITE_SIGNALS_REGION` | `SANDBOX` (with `pk_test_` keys; used when not set), `DEFAULT` or `EU`. |

The bank backend must allow this page's origin (CORS). The four example backends allow `http://localhost:5173` by
default through their `BANK_ALLOWED_ORIGIN` setting and listen on port 5000.

To point the page at another backend, start that backend on port 5000 or change `VITE_BANK_API_URL`.

`npm run build` type-checks and builds; `npm test` runs the Vitest tests (the SDK and `fetch` are faked, nothing
leaves your machine).

## Install the SDK

With npm (used here):

```
npm install --save-exact @complead/signals-web
```

```ts
import { CompleadSignals, Region } from "@complead/signals-web";
```

Or as a script tag, where the SDK is exposed as `CompleadSignals` (and `CompleadSignalsRegion`):

```html
<script src="https://cdn.complead.ai/signals/1.1.0/signals.min.js"
        integrity="sha384-p9NtN2jvUw7IL4mG3gpxsHu9N9FGZc8Q9z3ScPp/SV8N2YDm3zKDsSdhSiT+TJdf" crossorigin="anonymous"></script>
```

## Content Security Policy

Allow the CDN in `script-src` (only if you use the script tag) and the Signals host and your bank API in
`connect-src`:

```
script-src 'self' 'nonce-...' https://cdn.complead.ai;
connect-src 'self' https://sandbox-signals.complead.ai http://localhost:5000;
```

Use `https://signals.complead.ai` (`DEFAULT`) or `https://signals-eu.complead.ai` (`EU`) with live keys, or your own
first-party host when you set `baseUrl`.

## Bank API used

| Call | Purpose |
|---|---|
| `POST /customers` | Sign up |
| `POST /login` | Log in, returns a token |
| `POST /transfers` | Send a transfer (Bearer token) |
| `POST /logout` | Sign out (Bearer token) |

## Documentation

- [Signals web SDK](https://docs.complead.ai/signals-web/)
- [Signals web changelog](https://docs.complead.ai/signals-changelog-web/)

## Other examples

- [complead-dotnet-examples](https://github.com/compleadai/complead-dotnet-examples)
- [complead-node-examples](https://github.com/compleadai/complead-node-examples)
- [complead-java-examples](https://github.com/compleadai/complead-java-examples)
- [complead-python-examples](https://github.com/compleadai/complead-python-examples)
- [complead-signals-web-examples](https://github.com/compleadai/complead-signals-web-examples)
- [complead-signals-android-examples](https://github.com/compleadai/complead-signals-android-examples)

## License

Apache-2.0, see [LICENSE](LICENSE).
