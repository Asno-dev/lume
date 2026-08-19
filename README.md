<div align="center">
  <img src="public/lume.svg" alt="Lume logo" width="96" height="96" />
  <h1>Lume</h1>
  <p><strong>AI-powered vector UI/UX design studio</strong></p>
  <p>
    Describe an app in plain English and Lume generates complete, fully-built
    mobile screen layouts on an infinite canvas — ready to refine, remix, and
    export as production-ready React + Tailwind or HTML/CSS code.
  </p>

  [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
  [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6.svg)](#tech-stack)
  [![React](https://img.shields.io/badge/React-19-61dafb.svg)](#tech-stack)
</div>

## Screenshots

<table>
  <tr>
    <td align="center"><img src="screenshots/home.png" alt="Lume Home Dashboard" width="100%" /><br /><b>Home Dashboard</b></td>
    <td align="center"><img src="screenshots/canvas.png" alt="Lume Design Canvas" width="100%" /><br /><b>AI-Generated Layouts on the Canvas</b></td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/export.png" alt="Lume Code Export" width="60%" />
  <br />
  <b>One-click React + Tailwind Code Export</b>
</p>

## Features

- **AI Prompt-to-Design** — Describe any product and get 5 complete, fully-populated mobile screens (status bar, headers, content sections, bottom nav) with zero dead space.
- **Complete Layout Generation** — Every screen is fully built top-to-bottom with 20+ elements, strict spacing, real content, and WCAG AA color contrast.
- **Design Systems & Style Presets** — Choose from Primer, Material 3, shadcn/ui, Tailwind UI and more, or apply one of 15+ color/typography style presets.
- **Infinite Canvas Editor** — Frame, rectangle, circle, and text tools with layers, properties, alignment, undo/redo, and auto-save to localStorage.
- **Interactive Style Guide** — Colors and typography auto-extract from your layouts and update live as you edit.
- **AI Code Export** — Convert any layout to clean, responsive, accessible React + Tailwind or HTML/CSS code with designer notes.
- **Multi-Model Support** — Works with Gemini and any OpenAI-compatible provider.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS 4, Motion, Lucide icons
- **Backend:** Express, Vite middleware
- **AI:** Google Gemini (via `@google/genai`) + OpenAI-compatible providers

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set your `GEMINI_API_KEY` in `.env.local` (see [.env.example](.env.example)).
3. Start the app:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3001

## Scripts

| Command         | Description                                  |
| --------------- | -------------------------------------------- |
| `npm run dev`   | Start the dev server with hot reload         |
| `npm run build` | Build the client and bundle the server       |
| `npm run start` | Run the production server (`dist/server.cjs`) |
| `npm run lint`  | Type-check the codebase                      |

## About

Lume is an AI-powered vector UI/UX design and prototyping platform inspired by Figma, with real-time canvas generation, smart copywriting, and seamless React + Tailwind code export. Use it to design the full flows for any product in minutes.

## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

Please read our [Contributing Guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md) to get started. We also have a [Security Policy](SECURITY.md) and [Changelog](CHANGELOG.md).

1. Fork the project
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a pull request

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.

## Acknowledgements

- Built with [React](https://react.dev), [Vite](https://vite.dev), and [Tailwind CSS](https://tailwindcss.com)
- Powered by [Google Gemini](https://ai.google.dev) and OpenAI-compatible providers