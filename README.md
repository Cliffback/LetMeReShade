# LetMeReShade 🎮
*A community-maintained fork of [LetMeReShade](https://github.com/itsOwen/LetMeReShade) by [itsOwen](https://github.com/itsOwen).*

All credit goes to the original author for his incredible work.  
The goal of this fork is to keep the project alive — updating it to support future versions of ReShade, as well as adding quality-of-life improvements and fixes — since [itsOwen](https://github.com/itsOwen) has mentioned that he won’t have time to maintain the original project anymore.

Initially based on **LetMeReShade v1.8**, this fork uses semantic versioning via release-please, continuing from v1.8.0 as its baseline.

Contributions and feedback are very welcome!

[![Decky Plugin](https://img.shields.io/badge/Decky-Plugin-brightgreen.svg)](https://github.com/SteamDeckHomebrew/decky-loader)
[![License](https://img.shields.io/badge/license-BSD--3-blue.svg)](LICENSE)
[![GitHub Release](https://img.shields.io/github/v/release/itsOwen/LetMeReShade?style=flat-square)](https://github.com/itsOwen/LetMeReShade/releases)
[![Steam Deck Compatibility](https://img.shields.io/badge/Steam%20Deck-Compatible-success.svg)](https://store.steampowered.com/steamdeck)
![Downloads](https://patient-fire-5dbf.owensingh72.workers.dev/downloads)
![Updates](https://patient-fire-5dbf.owensingh72.workers.dev/updates)

> 🚀 **Ultimate Steam Deck Graphics Enhancement Suite** - Advanced shader customization with ReShade for next-level visual fidelity

![LetMeReShade Banner](assets/shade.jpg)

## ✨ Features

### 🛠️ **Core Functionality**
- **ReShade** - Industry-standard post-processing for DirectX/OpenGL games
- ⚡ One-click installation and management
- 🎯 Automatic game detection and configuration
- 🔧 Manual DLL patching capabilities
- 🌐 Global preset management with custom shader support
- 🎮 In-game overlay accessible via **HOME** key
- ⚙️ Steam Deck-optimized configurations
- 🖥️ Supports AUTO HDR for OLED Screens
- 🎪 Full support for Heroic Games (Epic Games, GOG, Amazon Games)

## 📋 Prerequisites

| Requirement | Description |
|-------------|-------------|
| 🔌 **Decky Loader** | Must be installed on your Steam Deck |
| 🌐 **Internet Connection** | Required for initial setup and shader downloads |
| 💾 **Storage Space** | 500MB+ recommended for shader libraries |
| 🖥️ **Compatible OS** | SteamOS or compatible variants (Bazzite/ChimeraOS) |

## 🚀 Installation

### 📦 ReShade Installation

1. **📥 Download Latest Release**
   ```bash
   # Navigate to releases and download the latest version
   ```

2. **📁 Extract and Install**
   ```bash
   # Extract files to: homebrew/plugins/<LetMeReShade-folder>
   ```

3. **🔄 System Restart**
   ```bash
   # Restart Steam Deck to complete installation
   ```

> ⚠️ **Important Note**: ReShade conflicts with FGMOD due to shared DLL files. Uninstall or unpatch one before enabling the other.

## 🎮 Usage

### 🏁 Initial Setup

1. **🔍 Access Plugin Interface**
   - Open Quick Access Menu → Navigate to LetMeReShade

2. **🎛️ In-Game Access**
   - Launch game → Press **HOME** key for overlay
   > 💡 **Tip:** On compact or laptop keyboards, the Home key is often `Fn + Left Arrow`. If your keyboard lacks a Home key entirely, you can change the overlay key in `ReShade.ini` under `[INPUT]` → `KeyOverlay` (see [Virtual Key Codes](https://learn.microsoft.com/en-us/windows/win32/inputdev/virtual-key-codes)).

### 🎨 Shader Management

| Action | Method |
|--------|--------|
| **Enable Effects** | Plugin interface toggle |
| **Adjust Settings** | In-game overlay (HOME key) |
| **Load Presets** | Global preset manager |
| **Custom Shaders** | Drop files in designated folders |

## 🔧 Manual Patching

### 📖 Stardew Valley Example

> 💡 **Use Case**: When automatic patching doesn't work out of the box

**Step-by-Step Process:**

1. **🔌 Plugin Installation**
   ```bash
   # Install latest LetMeReShade version
   ```

2. **🗑️ Clean Installation**
   ```bash
   # Uninstall Stardew Valley completely
   ```

3. **⚙️ Compatibility Configuration**
   ```
   Game Properties → Compatibility → Force Compatibility → Proton Experimental
   ```

4. **📥 Windows Version Install**
   ```bash
   # Reinstall game (Windows version will download)
   ```

5. **🎨 Manual Patch Application**
   ```
   LetMeReShade → Manual Patching → Select Game → Select DLL (OpenGL) → Apply Patch
   ```

6. **🎪 Additional Enhancements**
   ```bash
   # Download Fadedew preset → Place in Stardew Valley folder
   ```

## 🔧 Troubleshooting

> 📚 **Comprehensive Guide**: [LetMeReShade Complete Wiki Guide](https://github.com/itsOwen/LetMeReShade/wiki/LetMeReShade-Complete-Guide)

### 🚨 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| **🚫 Overlay Not Appearing** | • Verify DLL override selection<br>• Check Vulkan launch settings<br>• Confirm HOME key mapping<br>• Validate engine compatibility |
| **💥 Game Crashes on Launch** | • Try alternative DLL override<br>• Check shader compatibility<br>• Verify game support |
| **🐌 Performance Issues** | • Disable intensive shaders<br>• Update plugin version<br>• Verify shader repositories |

### 🔍 Advanced Troubleshooting

```bash
# Check log files
~/.local/share/Steam/logs/

# Verify installation
homebrew/plugins/LetMeReShade/

# Reset configuration
rm ~/.config/vkBasalt/vkBasalt.conf
```

## 📺 Video Guide

### New video Guide

[![📹 New Guide Setup Tutorial](https://img.youtube.com/vi/RvPkeBeSgoQ/maxresdefault.jpg)](https://youtu.be/RvPkeBeSgoQ)

### Old guide (still relevant)

[![📹 Complete Setup Tutorial](https://img.youtube.com/vi/4uTVz7deH6E/maxresdefault.jpg)](https://youtu.be/4uTVz7deH6E)

*Click to watch the comprehensive setup and usage tutorial*

## 🤝 Contributing

We welcome community contributions! Here's how you can help:

### 🐛 **Bug Reports**
- Use GitHub Issues with detailed reproduction steps
- Include system specifications and error logs

### 💡 **Feature Requests**
- Propose new functionality via GitHub Discussions
- Provide use cases and implementation suggestions

### 🔧 **Pull Requests**
- Fork the repository and create feature branches
- Follow existing code style and documentation standards

### 🎨 **Shader Presets**
- Share custom presets with the community
- Include screenshots and compatibility notes

## 🛠️ Development

### 📦 Creating a Dev Build

For developers who want to test local changes easily, follow these steps:

1. **🔨 Build the Plugin**
   ```bash
   pnpm run dev-build
   ```

2. **📁 Locate the Build**

   The script creates a versioned zip file in the `builds/` directory:
   ```
   builds/LetMeReShade_v1.8.0-dev.1.zip
   ```

   The dev counter automatically increments if a build with the same version already exists.

3. **📲 Install on Steam Deck**

   - Extract the zip file contents
   - Copy the `LetMeReShade` folder to: `~/homebrew/plugins/`
   - Enable Developer Mode in Decky Loader settings
   - Install the plugin from the zip file

### 🖼️ Visual Regression Tests

The plugin UI only renders inside Steam, so the visual tests render it in a small harness (`visual/`) instead. Vite swaps `@decky/api` for fixture-driven mocks and `@decky/ui` for Steam-like stand-ins. Playwright then screenshots each section in named states (not installed, installed, loading, errors, long names, modals, and so on) and compares the result to the baselines in `visual/__screenshots__/`. Backend states live in `visual/fixtures/scenarios.ts`.

The stand-ins only approximate Steam's styling. They catch regressions in the plugin's own markup and inline styles, not in Steam's components.

Screenshots differ between machines because of fonts, so the tests always run in the official Playwright container (Podman or Docker required):

```bash
pnpm test:visual                 # compare against the baselines
pnpm test:visual:update          # rewrite baselines after an intended UI change
pnpm test:visual steam-games     # run one spec file
```

Review the changed PNGs before committing them. When CI fails, the `visual-diffs` artifact contains the HTML report with expected, actual, and diff images. `pnpm test:visual:ui` opens Playwright's UI mode on the host for debugging. Don't commit baselines made that way.

**Live smoke test (local only).** `pnpm test:visual:live` connects to a running Steam client over CEF remote debugging (`STEAM_CDP_URL`, default `http://localhost:8080`). It opens the plugin in the Quick Access Menu, checks that every section renders, and attaches a screenshot to `playwright-report/live/`. Start Steam in gamepad UI with Decky first, for example with `pnpm dev-test`, or forward the port from a Deck with `ssh -N -L 8080:localhost:8080 deck@steamdeck`. The test skips if Steam or Decky isn't reachable.

## 🔄 Automatic Updates

The plugin provides seamless updates for:

| Component | Update Method |
|-----------|---------------|
| **🎨 ReShade** | Automatic version checking |
| **📚 Shader Repositories** | Background synchronization |
| **🔌 Plugin Core** | Integrated update system |

## ⚖️ License

This project is licensed under the **BSD-3-Clause License**.

```
Copyright (c) 2024 LetMeReShade Contributors
All rights reserved.
```

See the [LICENSE](LICENSE) file for complete terms and conditions.

## 🙏 Acknowledgments

### 👨‍💻 **Core Contributors**
- **ZigmA** - Project inspiration and extensive testing support
- **xXJSONDeruloXx** - Foundation framework from *Decky Framegen* plugin
- **kevinlekiller** - *reshade-steam-proton* repository integration
- **DadSchoorse** - VkBasalt repository and Vulkan expertise
- **Gizzburt** - Special thanks to my buddy Gizz for helping me add AutoHDR support and also for his [Detailed Guide](https://www.reddit.com/r/SteamDeck/comments/1l9h2uv/steam_deck_oled_autohdr_and_you_a_guide/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_buttonBut)

### 🌟 **Community Support**
Special thanks to the Steam Deck homebrew community for continuous feedback and testing.

## 📞 Support & Help

### 🆘 **Getting Help**

1. **📖 Documentation First**
   - Review this README thoroughly
   - Check the [Wiki Guide](https://github.com/itsOwen/LetMeReShade/wiki/LetMeReShade-Complete-Guide)

2. **🔍 Search Existing Issues**
   - Browse [GitHub Issues](https://github.com/itsOwen/LetMeReShade/issues)
   - Check closed issues for solutions

3. **🆕 Report New Issues**
   - Provide detailed system information
   - Include reproduction steps
   - Attach relevant log files

### 📱 **Community Channels**
- **GitHub Discussions** - Feature requests and general discussion
- **GitHub Issues** - Bug reports and technical support

---

<div align="center">

**🎮 Made with ❤️ for the Steam Deck Community 🎮**

*Enhancing your gaming experience, one shader at a time*

</div>
