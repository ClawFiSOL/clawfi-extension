# ClawFi Extension

<p align="center">
  <img src="./docs/images/logo.png" alt="ClawFi Logo" width="128" />
</p>

<p align="center">
  <strong>Crypto Intelligence Overlay for DeFi Sites</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#installation">Installation</a> •
  <a href="#supported-sites">Sites</a> •
  <a href="#development">Development</a>
</p>

---

## Overview

ClawFi Extension provides real-time token analysis, risk signals, and market data directly on the DeFi sites you use. Get instant insights before making trades.

## Features

### 🔍 Injected UI Overlay
- **Content Script UI Injection** - Seamless overlay on supported sites
- **DOM Overlay Toolbar/Panel** - Non-intrusive floating interface
- **Augmented Page UI** - Enhanced browsing experience

### 📊 Token Intelligence
- Real-time price and market data from Dexscreener
- Holder concentration analysis
- Liquidity monitoring
- Contract verification status

### ⚠️ Risk Signals
- Honeypot detection
- Rug pull indicators
- Whale movement alerts
- Liquidity changes
- Contract risks

### 🎨 Apple Liquid Glass Design
- Modern translucent UI
- Smooth animations
- Dark mode optimized
- Minimalist aesthetic

## Supported Sites

| Site | Chain | Status |
|------|-------|--------|
| [Dexscreener](https://dexscreener.com) | Multi-chain | ✅ Full |
| [Clanker.world](https://clanker.world) | Base | ✅ Full |
| [Pump.fun](https://pump.fun) | Solana | ✅ Full |
| [Four.meme](https://four.meme) | BSC | ✅ Full |
| [Etherscan](https://etherscan.io) | Ethereum | ✅ Partial |
| [Basescan](https://basescan.org) | Base | ✅ Partial |
| [Solscan](https://solscan.io) | Solana | ✅ Partial |

## Installation

### From Chrome Web Store
*(Coming Soon)*

### Manual Installation

1. Download the latest release from [Releases](https://github.com/ClawFiAI/clawfi-extension/releases)
2. Unzip the file
3. Go to `chrome://extensions`
4. Enable "Developer mode"
5. Click "Load unpacked"
6. Select the unzipped folder

### Build from Source

```bash
# Clone the repo
git clone https://github.com/ClawFiAI/clawfi-extension.git
cd clawfi-extension

# Install dependencies
npm install

# Build
npm run build

# Load the 'dist' folder as unpacked extension
```

## Usage

1. Visit a supported site (e.g., dexscreener.com)
2. Navigate to a token page
3. Click the 🦀 floating button
4. View signals, market data, and assist tools

### Tabs

- **Signals** - Risk alerts and notifications
- **Market** - Price, volume, liquidity data
- **Assist** - Quick actions and links

## Configuration

Click the extension icon to access settings:

- **API Key** - Optional, for premium features
- **Kill Switch** - Disable all overlays
- **Notifications** - Enable/disable alerts

## Extension Capabilities

- **Client-side Page Augmentation** - All processing happens locally
- **In-Page Extension Interface** - Native-feeling integration
- **Shadow DOM Isolation** - No style conflicts
- **Manifest V3** - Latest Chrome extension standard

## Architecture

```
clawfi-extension/
├── src/
│   ├── background/         # Service worker
│   ├── content/           # Content scripts
│   │   ├── overlay/       # React overlays
│   │   └── sites/         # Site-specific scripts
│   ├── popup/             # Extension popup
│   └── options/           # Settings page
├── public/
│   └── icons/             # Extension icons
├── dist/                  # Build output
└── manifest.json
```

## Development

```bash
# Watch mode
npm run dev

# Type checking
npm run typecheck

# Linting
npm run lint
```

## Privacy

ClawFi Extension:
- ✅ Processes data locally
- ✅ No tracking or analytics
- ✅ No data collection
- ✅ Open source

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT © [ClawFi](https://github.com/ClawFiAI)

## Related Projects

- [ClawFi](https://github.com/ClawFiAI/clawfi) - Main monorepo
- [@clawfi/sdk](https://github.com/ClawFiAI/clawfi-sdk) - TypeScript SDK
- [dexscreener-ts](https://github.com/ClawFiAI/dexscreener-ts) - Dexscreener wrapper

---

<p align="center">
  Built with 🦀 by ClawFi
</p>
