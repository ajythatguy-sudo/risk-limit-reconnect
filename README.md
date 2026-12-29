# Which loss limit is active?

[Open the interactive demo](https://ajythatguy-sudo.github.io/risk-limit-reconnect/) · [Read the tests](limits.spec.ts) · [Browser test runs](https://github.com/ajythatguy-sudo/risk-limit-reconnect/actions/workflows/test.yml)

A trader saves a $1,000 daily loss limit while their strategy still enforces $650. The connection drops. When the screen comes back, which number should the trader rely on?

This standalone example tests that question with TypeScript and Playwright. All values are synthetic. The simulator runs entirely in memory, makes no network requests and has no broker connection, client code or account data. It models a UI contract, with no claim about the behavior of any live platform.

## Try it

Open the [live demo](https://ajythatguy-sudo.github.io/risk-limit-reconnect/) or download the repository and open `index.html` locally. Click **Disconnect**, **Simulate close**, then **Reconnect**. The active limit should show $650 until you click **Apply saved limit**. Reset or refresh for the original state.

## Run the tests

With Node.js 22 and npm installed, run these commands in the project folder.

```sh
npm install
npx playwright install chromium
npm test
```

On macOS or Linux with Google Chrome already installed, use `USE_SYSTEM_CHROME=1 npm test` after `npm install` to use that browser instead. The included GitHub Actions workflow runs on pushes and pull requests.

## What the tests catch

| Scenario | Expected behavior |
| --- | --- |
| Disconnect during an open position | The active amount displays as unknown until reconnect. The saved value stays visible and the apply button stays disabled. |
| Position closes while offline | Reconnect restores the original active amount. Applying the saved value is now possible and the change survives another reconnect. |
| Position opens while offline | The new position invalidates earlier permission to apply a change. |

To see a test fail, change the disconnected fallback for the active field in `index.html` from `'Unknown'` to `money(savedLimit)`. The first test should catch a false $1,000 display. Undo that change before publishing.

The fixture simulates connection state via buttons. Live WebSocket timing, persistence across reloads and server-side enforcement are outside the scope of this demo.
