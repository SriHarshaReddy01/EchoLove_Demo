# Blog2Audio: Setup & Usage Guide

## Table of Contents

- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Codebase Structure](#codebase-structure)
- [Usage Guide](#usage-guide)
- [Deployment Guidelines](#deployment-guidelines)
- [Troubleshooting](#troubleshooting)

## Installation

### 1. Install PNPM ##

**Linux & macOS:**  

```bash
curl -fsSL https://get.pnpm.io/install.sh | sh -
```

**Windows:**

```bash
Invoke-WebRequest https://get.pnpm.io/install.ps1 -UseBasicParsing | Invoke-Expression
```

### 2. Install Dependencies

```bash
pnpm install
```

## Environment Configuration

### 1. Set Up Environment File

Copy the example environment file:

```bash
cp .env.example .env
```

### 2. Configure API Keys

Update the `.env` file with your API keys and configuration:

```.env
# Required API keys and configuration values
DATABASE_URL=mongodb://...           # MongoDB connection string
CLERK_SECRET_KEY=sk_...              # Clerk authentication key
ANTHROPIC_API_KEY=sk-ant-...         # Claude AI key
FIRECRAWL_API_KEY=fc-...             # Web scraping API key
SPEECHIFY_API_KEY=...                # Text-to-speech API key

# Cloudflare R2 storage (required)
CLOUDFLARE_ACCESS_KEY_ID=...
CLOUDFLARE_SECRET_ACCESS_KEY=...
CLOUDFLARE_R2_BUCKET=...
CLOUDFLARE_ACCOUNT_ID=...

# Trigger service (required)
TRIGGER_PROJECT_ID=proj_...
TRIGGER_SECRET_KEY=tr_...

# Clerk public URLs (required)
NEXT_PUBLIC_WEB_URL=http://...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_FORCE_REDIRECT_URL=/onboarding

# Optional API keys
OPENAI_API_KEY=sk-proj-...           # Optional for additional features
ZYPHRA_API_KEY=zsk-...               # Optional for alternative TTS
CLERK_WEBHOOK_SECRET=whsec_...       # Optional for Clerk webhooks
NEXT_PUBLIC_APP_NAME=Blog2Audio      # Optional app name
```

### 3. Required Service Accounts

| Service                | Purpose                | Registration Link                                       |
| ---------------------- | ---------------------- | ------------------------------------------------------- |
| **Claude (Anthropic)** | AI text generation     | [Sign Up](https://claude.ai/login)                      |
| **Speechify API**      | Text-to-speech         | [Sign Up](https://console.sws.speechify.com/signup)     |
| **Firecrawl**          | Web scraping           | [Sign Up](https://www.firecrawl.dev/signin/signup)      |
| **MongoDB**            | Database               | [Sign Up](https://www.mongodb.com/cloud/atlas/register) |
| **Clerk Auth**         | Authentication         | [Sign Up](https://dashboard.clerk.com/sign-up)          |
| **Trigger.dev**        | Background jobs        | [Sign Up](https://cloud.trigger.dev/login)              |
| **Cloudflare R2**      | File storage           | [Sign Up](https://dash.cloudflare.com/sign-up)          |
| **Zyphra** (Optional)  | Alternative TTS        | [Sign Up](https://playground.zyphra.com/sign-up)        |
| **OpenAI** (Optional)  | Additional AI features | [Sign Up](https://auth.openai.com/create-account)       |

### 4. API Key Reference

| API Key             | Format          | Purpose                | Source                                                       |
| ------------------- | --------------- | ---------------------- | ------------------------------------------------------------ |
| `DATABASE_URL`      | `mongodb://...` | MongoDB connection     | Your MongoDB provider                                        |
| `CLERK_SECRET_KEY`  | `sk_...`        | Auth & user management | [Clerk Dashboard](https://clerk.dev/)                        |
| `ANTHROPIC_API_KEY` | `sk-ant-...`    | AI processing          | [Anthropic](https://www.anthropic.com/)                      |
| `FIRECRAWL_API_KEY` | `fc-...`        | Web scraping           | [Firecrawl Docs](https://docs.firecrawl.io)                  |
| `SPEECHIFY_API_KEY` | Varies          | Text-to-speech         | [Speechify Developers](https://www.speechify.com/developers) |
| `CLOUDFLARE_*`      | Various         | Audio file storage     | [Cloudflare R2](https://www.cloudflare.com/products/r2/)     |
| `TRIGGER_*`         | With prefixes   | Background jobs        | [Trigger.dev](https://trigger.dev/)                          |
| `NEXT_PUBLIC_*`     | Various         | Frontend config        | Your deployment setup                                        |

> **Important:** Always store API keys securely in environment variables or a secure vault.

## Codebase Structure

### Directory Overview

| Directory            | Purpose                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `engine/`            | Core logic for audio synthesis, content generation, and scraping |
| `engine/services/`   | Text-to-speech providers and content transformations             |
| `src/app/`           | Next.js routes and pages (server & client components)            |
| `src/features/`      | Feature modules (auth, generations, media, voice-profiles)       |
| `src/lib/clients/`   | External API clients (b2v, clerk, speechify)                     |
| `src/lib/env.ts`     | Environment variable definitions and validations                 |
| `public/`            | Static assets (images, icons, media)                             |
| `tailwind.config.ts` | TailwindCSS configuration                                        |

### Key Files

- **`engine/services/blog2voice/index.ts`**: Main orchestration logic
- **`engine/services/audio/providers/*`**: Text-to-speech providers
- **`src/app/page.tsx`**: Landing page with generation integration

## Usage Guide

### Basic Commands

**Start Development:**

```bash
pnpm dev
```

**Build for Production:**

```bash
pnpm build
```

**Run Production Server:**

```bash
pnpm start
```

### Workflow

1. **Paste a Blog URL** into the app's input field
2. **Select Voice Profile** or provide a reference audio to clone
3. **Initiate Conversion** to generate the audio
4. **Listen/Download** the resulting audio file

### Configuration Options

- **Language**: `en-US` by default, configurable in environment
- **TTS Provider**: `Speechify` (default)
- **Audio Format**: Typically `audio/mp3` (other formats available)

## Deployment Guidelines

1. **Build the project:**

   ```bash
   pnpm build
   ```

2. **Run production server:**

   ```bash
   pnpm start
   ```

3. **Configure environment variables** in your hosting platform (Vercel, AWS, Docker)

4. **Enable SSL/HTTPS** for secure data handling

## Troubleshooting

### Missing Audio or Empty File

- Verify `SPEECHIFY_API_KEY` is correct
- Ensure you have a valid voice ID if required
- Check service provider logs

### Invalid Claude (Anthropic) Exceptions

- Verify `ANTHROPIC_API_KEY` is valid and not expired
- See [Anthropic documentation](https://www.anthropic.com/) for key management

### Scraping Failure

- Confirm `FIRECRAWL_API_KEY` is valid
- Verify target site is publicly accessible
- Check for rate limits or domain restrictions

### Deployment Issues

- Verify environment variables are properly loaded
- For Docker, ensure `.env` file is copied or variables are in compose file

For additional assistance, consult provider documentation or open an issue in the repository.
