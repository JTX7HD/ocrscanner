# 🔬 OptiScan AI — Darkroom OCR Reader

A modern, high-precision, client-side **OCR Document Reader** web application designed with a physical darkroom / optical scanner aesthetic. Built using React, Tailwind CSS, and Tesseract.js.

![OptiScan Preview](src/assets/hero.png)

## 🌟 Key Features

- **100% Offline & Private**: Zero backend, zero database, zero API keys. Everything runs 100% inside your browser using WebAssembly.
- **Darkroom / Optical Instrument Aesthetic**: High-contrast slate metal console, fluorite laser cyan indicators (`#00FFD1`), coordinate rulers (0–30cm), reticle focal guides, and monospaced paper output sheets.
- **Peak Accuracy Pre-Processing Engine**:
  - **Bradley Local Adaptive Thresholding**: Computes local integral-image averages in $O(N)$ linear time to handle glare, paper folds, and uneven shadows.
  - **Inverted Dark-Mode Text Detection**: Automatically detects dark background blocks (code blocks, dark UI panels) and flips contrast locally for 100% recognition.
  - **Super-Resolution Upscaling**: Upscales low-DPI web screenshots by 2.5x–3.0x using bicubic smoothing, expanding 10px microtext into optimal 30px neural matrix heights.
  - **3x3 Median Denoising**: Removes sensor noise and phone camera artifacts before binarization.
- **Interactive Bounding Box Overlays**: Displays word-level cyan bounding rectangles over original scanned images on hover.
- **Proofreading & Confidence Flags**: Low-confidence extracted words are highlighted with dotted amber underlines and tooltips showing match scores.
- **Simulated Real-Time Scanner Hero**: Visual laser sweep and monospaced console characters typing stream.
- **Scanned Archives History**: LocalStorage cached plate thumbnails for quick re-inspection.
- **Export Options**: Copy to clipboard, download as `.txt`, and edit in real-time.

---

## 🛠️ Technology Stack

- **Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **OCR Engine**: [Tesseract.js](https://tesseract.projectnaptha.com/) (WebAssembly & Deep Learning LSTM models)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/JTX7HD/ocrscanner.git
   cd ocrscanner
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch development server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.

---

## 📦 Production Build

To bundle the application into static client files:

```bash
npm run build
```

The output will be generated inside the `dist/` directory, ready for serverless deployment on **Vercel**, **Netlify**, or **GitHub Pages**.

---

## 📄 License

MIT License — feel free to use and customize for your own projects!
