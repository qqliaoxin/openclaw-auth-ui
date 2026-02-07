# OpenClaw Auth UI

A lightweight web interface for OAuth-based model authentication, supporting multiple providers including Qwen, OpenAI, MiniMax, and Google.

## Features

- **Multi-Provider OAuth**: Qwen Portal, OpenAI Codex, MiniMax, Google Antigravity, Google Gemini CLI
- **Auto-Open Authorization**: Automatically opens the provider's authorization page in a new tab
- **Clickable Authorization Link**: Manual fallback link displayed in the UI
- **Token Redirection**: Seamlessly passes the authorization token to the OpenClaw Gateway root path
- **Dark-Themed UI**: Modern, responsive interface with gradient accents
- **Internationalization**: Auto-detects browser language (Chinese/English)

## Prerequisites

- Node.js 18+ (24.x recommended)
- pnpm (preferred) or npm

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/openclaw/openclaw-auth-ui.git
cd openclaw-auth-ui
pnpm install
```

### 2. Build

```bash
pnpm build
```

### 3. Run

```bash
# Option A: Production build
HOST=localhost PORT=3300 BASE_PATH=/auth pnpm start:dist

# Option B: Development
pnpm start

# Option C: CLI
node bin/cli.js --port=3300 --host=localhost --base-path=/auth
```

### 4. Access

Open your browser to:

```
http://localhost:3300/auth/
```

Select a provider, click **Start Authorization**, complete the OAuth flow, and you'll be redirected to the OpenClaw Gateway with your token.

## Packaging & Local Deployment

### Create Package

```bash
rm -rf dist openclaw-auth-ui-*.tgz
pnpm build
pnpm pack
```

### Install & Run Locally

```bash
# Install tarball
npm i ./openclaw-auth-ui-0.1.0.tgz

# Run
npx openclaw-auth-ui --port=3300
```

### One-Shot npx

```bash
npx -p file:$(pwd) openclaw-auth-ui --port=3300 --host=localhost --base-path=/auth
```

## Linux Deployment Example

```bash
# 1. Install Node.js 24.x (via brew)
brew install node@24
brew unlink node
brew link --overwrite --force node@24

# 2. System dependencies
apt update
apt install -y build-essential python3 make g++
pnpm approve-builds -g

# 3. Install Auth UI
pnpm remove -g openclaw-auth-ui
export GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no"
pnpm add -g /root/openclaw-auth-ui-0.1.0.tgz --force

# 4. Start service
openclaw-auth-ui --port=3300 --host=localhost --base-path=/auth

# 5. Authorize devices (optional)
openclaw devices list
openclaw devices approve <device-id>
```

## Configuration

| Variable     | Default     | Description                    |
|--------------|-------------|--------------------------------|
| `PORT`       | `3000`      | Server port                    |
| `HOST`       | `localhost` | Server host                    |
| `BASE_PATH`  | `/auth`     | Base path for static assets    |

## Development

```bash
pnpm install
pnpm start          # dev server
pnpm build          # production build
```

## License

MIT