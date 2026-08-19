# Contributing to Lume

First off, thank you for taking the time to contribute! 🎉

The following is a set of guidelines for contributing to Lume. These are mostly guidelines, not rules. Use your best judgment and feel free to propose changes to this document in a pull request.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [What Should I Know Before Getting Started?](#what-should-i-know-before-getting-started)
- [How Can I Contribute?](#how-can-i-contribute)
  - [Reporting Bugs](#reporting-bugs)
  - [Suggesting Enhancements](#suggesting-enhancements)
  - [Your First Code Contribution](#your-first-code-contribution)
  - [Pull Requests](#pull-requests)
- [Styleguides](#styleguides)
  - [Git Commit Messages](#git-commit-messages)
  - [TypeScript Styleguide](#typescript-styleguide)

## Code of Conduct

This project and everyone participating in it is governed by the [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior.

## What Should I Know Before Getting Started?

Lume is an AI-powered vector design studio. The core concepts live in a few key places:

- **`src/components/`** — React UI components (canvas, toolbars, sidebars, modals).
- **`src/utils/`** — Layer generation, style presets, templates, and layout helpers.
- **`server.ts`** — The Express + Vite server and all `/api/ai/*` endpoints.
- **`public/`** — Static assets including the logo.

## How Can I Contribute?

### Reporting Bugs

Before creating a bug report, please double-check the open issues to see if it has already been reported. If you find a closed issue that seems like the same thing, open a new issue and link to it.

When you are creating a bug report, please include as many details as possible and fill out the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md).

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please fill in the [feature request template](.github/ISSUE_TEMPLATE/feature_request.md) and include the steps that you imagine you would take if the feature existed.

### Your First Code Contribution

Unsure where to begin? You can start by looking through the `good first issue` and `help wanted` issues.

### Pull Requests

Please follow these steps to have your contribution considered by the maintainers:

1. Fork the repository and create your branch from `main`.
2. If you've added code that should be tested, add tests.
3. Make sure your code passes `npm run lint` (TypeScript type-checking).
4. Update the README.md with details of changes if the interface or behavior changed.
5. Ensure your pull request description clearly describes the problem and solution. Include the relevant issue number if applicable.

## Styleguides

### Git Commit Messages

- Use the present tense ("Add feature" not "Added feature").
- Use the imperative mood ("Move cursor to..." not "Moves cursor to...").
- Limit the first line to 72 characters or fewer.
- Reference issues and pull requests liberally after the first line.

### TypeScript Styleguide

- Prefer functional components with hooks over class components.
- Use explicit types for props; avoid `any` unless absolutely necessary.
- Follow existing naming conventions (`camelCase` for variables/functions, `PascalCase` for components/types).
- Run `npm run lint` before pushing.

Thanks again for helping make Lume better! 💡