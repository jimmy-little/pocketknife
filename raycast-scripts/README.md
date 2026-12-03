# Pocketknife Raycast scripts

Raycast Script Commands that hand off to Pocketknife via its `pocketknife://`
URL scheme (see `main.js`). Each one opens Pocketknife to a specific tool,
drops in some input (an argument or the current clipboard), and runs the
action — no custom Raycast extension needed.

## One-time setup

1. Raycast → Settings → Extensions → Script Commands → **Add Script Directory**.
2. Point it at this folder (`raycast-scripts/`).
3. The scripts show up in Raycast's root search as "Validate JSON (Clipboard)",
   "Generate UUIDs", etc.

Pocketknife itself must be installed at `/Applications/Pocketknife.app` (or
at least registered once) for macOS to know how to open `pocketknife://` —
run `npm run dist` and install the DMG if you haven't.

## What's here

| Script | What it does |
|---|---|
| `pocketknife-json-validate.sh` | Validates the JSON on the clipboard |
| `pocketknife-json-pretty.sh` | Pretty-prints the JSON on the clipboard |
| `pocketknife-json-minify.sh` | Minifies the JSON on the clipboard |
| `pocketknife-uuid.sh` | Generates UUIDs; takes an optional count argument (default 5) |
| `pocketknife-base64-encode.sh` / `-decode.sh` | Base64 encode/decode the clipboard |
| `pocketknife-url-encode.sh` / `-decode.sh` | URL encode/decode the clipboard |
| `pocketknife-open.sh` | Just brings Pocketknife to the front |

## Adding another one

Copy any script, change the `@raycast.title`, and point the `open` call at a
different `tool/<id>` and `action=<slug of the button label>` (see the
`panel.deepLinkRun` convention in `src/toolkit.js`). To pass input explicitly
instead of using the clipboard, add `&input=<urlencoded text>` to the URL —
useful for an argument-driven script where the value comes from Raycast's
own argument field rather than the clipboard.
