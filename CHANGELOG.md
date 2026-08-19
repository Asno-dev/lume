# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Initial public release of Lume, an AI-powered vector design studio.
- Prompt-to-design generation that produces 5 complete mobile screens per request.
- Completeness repair pass (`repairGeneratedLayout`) that drops empty frames,
  repairs orphaned children, and orders layers for correct render order.
- Design systems (Primer, Material 3, shadcn/ui, Tailwind UI, and more) and
  style presets.
- AI code export to React + Tailwind and HTML/CSS.
- Multi-provider support: Google Gemini and OpenAI-compatible endpoints.
- Project logo, screenshots, README, contribution guide, security policy, and
  code of conduct.