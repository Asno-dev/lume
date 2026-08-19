# Security Policy

## Supported Versions

Lume is under active development. Security updates are applied to the latest
release and to the `main` branch.

| Version      | Supported          |
| ------------ | ------------------ |
| main         | :white_check_mark: |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability in Lume,
please **do not** open a public issue. Instead, report it privately.

To report a vulnerability, please use GitHub's private vulnerability reporting
feature on this repository, or contact the maintainers directly.

When reporting, please include:

- A description of the vulnerability and the impact
- Steps to reproduce it
- The affected versions
- Any suggested fixes, if known

You should receive a response within 72 hours. If the issue is confirmed, a
security advisory and a patched release will be coordinated as soon as possible.

## Disclosure Policy

- Vulnerabilities are disclosed privately to the reporter first.
- A fix is prepared and tested before public disclosure.
- Public disclosure happens after a patched release is available.

## Security Best Practices

- Never commit secrets or API keys. Use `.env.local` locally and set the
  `GEMINI_API_KEY` via your hosting environment's secret store.
- Keep dependencies up to date.
- Report any suspicious activity or findings responsibly.