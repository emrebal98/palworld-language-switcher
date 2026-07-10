<div align="center">
  <img src="./public/logo.png" alt="Palworld Language Switcher" width="220" />

  # Palworld Language Switcher

  A tiny desktop tool to change the **language** of Palworld on **Xbox / PC Game Pass (Microsoft Store)**, which has no in-game language selector.

  [![Download](https://img.shields.io/badge/Download-Latest%20Release-d4a853?style=for-the-badge)](https://github.com/emrebal98/palworld-language-switcher/releases/latest)

</div>

---

## Why this exists

The Xbox / Microsoft Store (WinGDK) build of Palworld ships **without an in-game language option**. The language is instead read from a config file:

```
%localappdata%\Pal\Saved\Config\WinGDK\Engine.ini
```

This app edits the `Culture` value in that file's `[Internationalization]` section for you, so you don't have to touch it by hand.

## Usage

1. **Close Palworld** (the game must not be running).
2. Open **Palworld Language Switcher**.
3. Pick a language and click **Apply**.
4. **Launch Palworld** normally — it starts in the new language.

That's it. The tool creates the config file with a sensible default if it doesn't exist yet.

## Download

Grab the latest installer from the [**Releases**](https://github.com/emrebal98/palworld-language-switcher/releases/latest) page:

- `Palworld Language Switcher_x.y.z_x64-setup.exe` — Windows installer (~3.6 MB). Requires the WebView2 runtime, which is preinstalled on Windows 10/11 and auto-downloaded by the installer if missing.

## Supported languages

`Deutsch` · `English` · `Español` · `Español (México)` · `Français` · `Bahasa Indonesia` · `Italiano` · `日本語` · `한국어` · `Polski` · `Português (Brasil)` · `Русский` · `ไทย` · `Türkçe` · `Tiếng Việt` · `简体中文` · `繁体中文`

## Build from source

Prerequisites: [Rust](https://www.rust-lang.org/tools/install), [Bun](https://bun.sh), and the [Tauri v2 prerequisites](https://v2.tauri.app/start/prerequisites/) for Windows.

```bash
bun install          # install frontend deps
bun run tauri dev    # run in dev mode
bun run tauri build  # produce the NSIS installer in src-tauri/target/release/bundle/nsis
```

**Tech stack:** [Tauri 2](https://v2.tauri.app) (Rust) · [React 19](https://react.dev) + TypeScript · [Tailwind CSS 4](https://tailwindcss.com) · [Base UI](https://base-ui.com).

## Disclaimer

This is an **unofficial, fan-made** utility. It is **not affiliated with, endorsed by, or associated with Pocketpair, Inc.** or the Palworld game in any way. "Palworld" and all related names and assets are trademarks of their respective owners. Use at your own risk.

The app only reads and writes the single `Engine.ini` config file described above — it does not modify game files, memory, or network traffic.

## License

[MIT](./LICENSE)
