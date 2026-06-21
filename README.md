# Paperclip AI Config

Custom Paperclip AI plugins and setup for connecting Linear and Slack.

## Structure

```
paperclip-ai-config/
├── packages/
│   ├── slack-plugin/     # Modified Slack Chat OS plugin (plain-text secrets support)
│   └── linear-plugin/    # Linear issue sync plugin (upstream: Oldharlem/paperclip-linear-plugin)
├── scripts/
│   ├── install-plugins.sh   # Builds and installs all plugins via Paperclip API
│   └── slack-proxy.mjs      # Reverse proxy that handles Slack url_verification challenge
└── README.md
```

## Plugins

### Slack Chat OS (`packages/slack-plugin`)

Fork of [mvanhorn/paperclip-plugin-slack](https://github.com/mvanhorn/paperclip-plugin-slack) with plain-text `slackToken` and `slackSigningSecret` fields so you don't need company-scoped secret refs.

**Features:** escalation, multi-agent sessions, media pipeline, custom commands, proactive suggestions, notifications.

### Linear (`packages/linear-plugin`)

Upstream: [Oldharlem/paperclip-linear-plugin](https://github.com/Oldharlem/paperclip-linear-plugin)

Two-way issue sync between Paperclip projects and Linear workspace.

## Setup

### 1. Install plugins

```bash
PAPERCLIP_COOKIE="your-session-token" ./scripts/install-plugins.sh
```

Get your session token from browser DevTools → Application → Cookies → `paperclip-default.session_token`.

### 2. Slack url_verification proxy

Slack's Event Subscriptions require a `url_verification` challenge response. The Paperclip webhook handler doesn't support this natively, so we use a proxy:

```bash
node scripts/slack-proxy.mjs
```

Then point ngrok at the proxy port (3101):

```bash
ngrok http 100.75.225.80:3101 --url=your-domain.ngrok-free.dev
```

Configure Slack Event Subscriptions to use:
`https://your-domain.ngrok-free.dev/api/plugins/paperclip-plugin-slack/webhooks/slack-events`

### 3. Configure plugins in Paperclip UI

- **Slack:** Settings → Plugins → Slack Chat OS → paste Bot Token and Signing Secret directly
- **Linear:** Settings → Plugins → Linear → paste Linear API key, configure project mappings

## Development

```bash
# Build a single plugin
cd packages/slack-plugin && npm install && npm run build

# Reinstall after changes (uninstall first)
curl -X DELETE "$PAPERCLIP_HOST/api/plugins/paperclip-plugin-slack" \
  -H "Referer: $PAPERCLIP_HOST/settings/instance/plugins" \
  -b "paperclip-default.session_token=$COOKIE"
```
