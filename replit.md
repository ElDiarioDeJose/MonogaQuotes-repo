# MonogaQuotes Discord Bot

A Discord bot that generates Monogatari anime-style scene images with text translated to Japanese, posted in response to specific message commands.

## Architecture

- **Runtime**: Node.js 20 (CommonJS)
- **Entry point**: `index.js`
- **No frontend** — this is a pure Discord bot (console workflow)

## Key Dependencies

- `discord.js` — Discord API client
- `@napi-rs/canvas` — Canvas rendering for image generation
- `canvas` — Font registration support
- `dotenv` — Environment variable loading
- `hepburn` — Romaji/Japanese transliteration helper

## Environment Variables / Secrets

- `TOKEN` — Discord bot token (required to run)

## How It Works

1. Bot connects to Discord using the `TOKEN` secret
2. Listens for messages containing `[text]` with an optional color prefix (e.g. `red[Hello]`)
3. Generates a 1280x720 Monogatari-style image with the text and its Japanese translation
4. Posts the image as an embed in the channel and deletes the original message

## Running

```bash
node index.js
```

## Workflow

- **Start application** — runs `node index.js` as a console workflow
