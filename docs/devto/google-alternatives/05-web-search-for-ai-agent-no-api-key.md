---
title: "Give Your AI Agent Web Search Without an API Key: A Three-Line MCP Setup"
published: false
description: "Most search APIs want a key and a card. Here is a free, read-only MCP server and JSON endpoint your agent can call today, with the limits."
tags: ai, mcp, api, tutorial
cover_image: ../img/google-alternatives/03-script-test.png
---

**Disclosure first:** I build [flisk search](https://search.flisk.si), the service used here.

Agents need to look things up. Google's results page needs JavaScript and challenges bots, so a plain request from your agent often gets nothing useful (see [the curl test](./02-google-blocks-scripts-search-api-for-agents.md)).

## Option 1: MCP

Add the server to your MCP client config:

```json
{ "mcpServers": { "flisk-search": { "url": "https://search.flisk.si/mcp" } } }
```

Four read-only tools: web search, place search, reverse geocode, place details. No key, no sign-in.

## Option 2: plain JSON

```bash
curl -s "https://search.flisk.si/api/search?q=mcp+servers" \
  | jq '.web[] | {title, url, source}'
```

Each web result has `title`, `url`, `snippet` and the `source` it came from.

## Prompt tip

Tell the agent to cite the `url` of every result it uses and to say when results came back empty. Empty cold results do happen.

## Limits

- No index of its own, so quality follows its sources.
- Cold queries ~2 s, warm ~0.1 to 0.2 s: cache answers.
- Be polite: about one request per second, and a real User-Agent.
- Read-only: it searches, it does not browse or fetch full pages.

Try it: <https://search.flisk.si>
