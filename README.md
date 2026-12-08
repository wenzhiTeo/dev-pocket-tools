<div align="center">

# Dev Pocket Tools

**Cross-platform developer utility & Japanese Kana learning suite** built with Expo, React Native, and TypeScript — runs seamlessly on **Web, iOS, and Android** from a single codebase.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-wenzhi--tools.expo.app-2563eb?style=flat-square)](https://wenzhi-tools.expo.app)
[![Expo](https://img.shields.io/badge/Expo-SDK%2053-000020?style=flat-square&logo=expo&logoColor=white)](#tech-stack)
[![React Native](https://img.shields.io/badge/React%20Native-0.79-61DAFB?style=flat-square&logo=react&logoColor=black)](#tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](#tech-stack)
[![License](https://img.shields.io/github/license/wenzhiTeo/dev-pocket-tools?style=flat-square)](LICENSE)

</div>

---

## Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="demo-images/home.png" alt="Dev Pocket Tools Home" width="440" /><br/>
      <sub><b>Home</b> — Clean launcher across all cross-platform utilities</sub>
    </td>
    <td align="center" width="50%">
      <img src="demo-images/curl-helper.png" alt="cURL Helper" width="440" /><br/>
      <sub><b>cURL Helper</b> — Rewrite URLs to localhost, swap tokens &amp; toggle noisy headers</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="demo-images/json-helper.png" alt="JSON Helper Redesigned Side-by-Side Viewer" width="440" /><br/>
      <sub><b>JSON Helper</b> — Side-by-side Source &amp; Extracted Preview with click-to-extract nodes</sub>
    </td>
    <td align="center" width="50%">
      <img src="demo-images/jp-learn.png" alt="Japanese 50-on Kana Learning" width="440" /><br/>
      <sub><b>Japanese Kana (50音)</b> — Interactive grid, flashcards, quiz &amp; speech pronunciation</sub>
    </td>
  </tr>
</table>

---

## Features

### cURL Helper
Parse, sanitize, and adapt production `curl` commands for local debugging in seconds:
- **URL Replacement**: Auto-extract the target origin and rewrite requests to `localhost` / custom dev hosts.
- **Token Replacement**: Swap `Authorization` bearer tokens without hand-editing long command strings.
- **Header Filtering**: Toggle off noisy browser headers (`User-Agent`, cookies, tracing headers) individually.
- **One-Click Minimize**: Strip redundant flags to produce a clean, copyable command.

### JSON Helper
Interactive JSON inspector and data transformer powered by a customized [`react-json-view-custom`](https://github.com/wenzhiTeo/react-json-view) tree component:
- **Click-to-Extract Tree**: Click any object or array node in the Source JSON pane to isolate it into the side-by-side Extracted Preview (via custom `onToggleCollapsed` interception).
- **Transform & Analyze Pipeline**:
  - **Key Extraction & Reordering** (`extractValues`, `orderControl`): Pick specific fields and sort records ascending/descending.
  - **Array Slicing & Length Limiting** (`sliceControl`, `arrayMaxLenControl`): Slice index ranges or cap large arrays for readable inspection.
  - **Numeric Aggregation** (`sumControl`): Quickly sum numeric fields across extracted array items.
- **Workspace Ergonomics**: Collapsible Viewer Settings and vertically resizable panes on Web.

### Japanese Kana Learning (50音)
Practice Hiragana, Katakana, or mixed character sets:
- **Interactive Grid** with persistent per-character accuracy tracking (`AsyncStorage`).
- **Flashcards** with flip animations and **Quiz Mode** with spaced-repetition practice.
- **Speech Pronunciation** powered by `expo-speech`.

---

## Getting Started

### Prerequisites
- **Node.js 18+** and `npm`
- **Expo Go** *(optional, for previewing on physical iOS/Android devices)*

### Installation & Local Development

```bash
git clone https://github.com/wenzhiTeo/dev-pocket-tools.git
cd dev-pocket-tools
npm install
npx expo start
```

Press a key in the Expo CLI, or target a platform directly:

```bash
npm run web      # Open in Web Browser
npm run ios      # Open in iOS Simulator (macOS + Xcode)
npm run android  # Open in Android Emulator
```

### Build & Deploy (Web)

```bash
# Export static web bundle into ./dist
npm run build:web

# Deploy to Expo Hosting via EAS
npx eas deploy
```

---

## Project Structure

```text
dev-pocket-tools/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx                 # Home launcher
│   │   ├── curl_helper.tsx           # cURL Helper screen
│   │   ├── json_helper.tsx           # JSON Helper screen (click-to-extract + transforms)
│   │   └── japanese_learning.tsx     # 50-on Kana learning screen
│   └── _layout.tsx                   # Expo Router root layout
├── components/
│   ├── custom/curl_helper.tsx        # cURL parser, header toggles & minimizer
│   ├── json_helper/
│   │   ├── arrayMaxLenControl.tsx    # Array truncation control
│   │   ├── extractValues.tsx         # Key extraction & filtering
│   │   ├── orderControl.tsx          # Ascending/descending sort control
│   │   ├── sliceControl.tsx          # Array slice range control
│   │   ├── sumControl.tsx            # Numeric field aggregation
│   │   ├── viewerSettings.tsx        # Tree viewer configuration
│   │   └── theme.ts                  # Unified JSON Helper design tokens
│   └── ui/                           # Shared cross-platform UI primitives
├── src/styles/global.ts              # Shared theme & responsive web styles
├── demo-images/                      # 2x Retina screenshots for README
├── assets/                           # App icons & fonts
└── hooks/                            # Color scheme & custom React hooks
```

---

## Tech Stack

- **Framework**: [Expo](https://expo.dev) (SDK 53) + [Expo Router](https://docs.expo.dev/router/introduction/)
- **UI**: React 19, React Native 0.79, React Native Web, [`react-json-view-custom`](https://github.com/wenzhiTeo/react-json-view)
- **Language**: TypeScript 5.8
- **Persistence & Speech**: `@react-native-async-storage/async-storage`, `expo-speech`, `expo-clipboard`

---

## License

[MIT](LICENSE)
