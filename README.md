<![CDATA[# AV Converter

![AV Converter Banner](./banner.png)

A powerful **client-side** Image and Video Converter built with React, TypeScript, and FFmpeg.wasm. All processing happens directly in your browser - no server uploads, complete privacy.

[![React](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![FFmpeg.wasm](https://img.shields.io/badge/FFmpeg.wasm-0.12-green?logo=ffmpeg)](https://ffmpegwasm.netlify.app/)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-5A0FC8?logo=pwa)](https://web.dev/progressive-web-apps/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## ✨ Features

### 🖼️ Image Processing
- **Format Conversion**: Convert between PNG, JPG, WebP, and GIF
- **Image Cropping**: Interactive crop tool with aspect ratio presets (1:1, 16:9, 4:3, 9:16, Free)
- **Resize**: Scale images to custom dimensions
- **Batch Processing**: Process multiple images at once

### 🎬 Video Processing
- **Format Conversion**: Convert between MP4, WebM, MKV, and GIF
- **Video to GIF**: Create animated GIFs from video files
- **Advanced Settings**: Control quality, resolution, bitrate, and more
- **Progress Tracking**: Real-time conversion progress with detailed status

### 🎨 User Experience
- **Dark/Light Mode**: Beautiful theme toggle with smooth transitions
- **Drag & Drop**: Easy file upload with drag & drop support
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Glassmorphism UI**: Modern, elegant interface design

### 📱 PWA Features
- **Installable**: Add to home screen on any device
- **Offline Support**: Works without internet connection
- **Auto Updates**: Service worker handles updates automatically

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/mongmonk/avconverter.git

# Navigate to project directory
cd avconverter

# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 18** | UI Framework |
| **TypeScript** | Type Safety |
| **Vite** | Build Tool & Dev Server |
| **Tailwind CSS** | Styling |
| **FFmpeg.wasm** | Media Processing |
| **React Easy Crop** | Image Cropping |
| **Vite PWA** | PWA Support |

## 🔒 Security & Privacy

- **100% Client-Side**: All processing happens in your browser
- **No Server Uploads**: Your files never leave your device
- **CORS Headers**: Configured for SharedArrayBuffer support
- **Secure by Design**: No external data transmission

## 📁 Project Structure

```
src/
├── components/
│   ├── DropZone.tsx        # File upload with drag & drop
│   ├── ImageProcessor.tsx  # Image conversion & editing
│   ├── VideoProcessor.tsx  # Video conversion
│   ├── ImageCropper.tsx    # Interactive crop tool
│   ├── FormatSelector.tsx  # Output format selection
│   ├── ProgressBar.tsx     # Conversion progress
│   └── ...
├── hooks/
│   └── useFFmpeg.ts        # FFmpeg.wasm integration
├── context/
│   └── ThemeContext.tsx    # Dark/Light mode
└── types/
    └── media.ts            # TypeScript definitions
```

## 🌐 Deployment

### Vercel / Netlify

The app requires special headers for SharedArrayBuffer support:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" },
        { "key": "Cross-Origin-Embedder-Policy", "value": "require-corp" }
      ]
    }
  ]
}
```

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [FFmpeg.wasm](https://ffmpegwasm.netlify.app/) - FFmpeg for the browser
- [React Easy Crop](https://github.com/ricardo-ch/react-easy-crop) - Image cropping component
- [Vite](https://vitejs.dev/) - Next generation frontend tooling

---

<p align="center">
  <b>Made with ❤️ using FFmpeg.wasm</b><br>
  All processing happens in your browser • No server uploads • Complete privacy
</p>
]]>
