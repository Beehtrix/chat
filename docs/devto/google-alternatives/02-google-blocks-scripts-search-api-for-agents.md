---
title: "Google Blocks Your Script? I Tested 8 Search Engines With Plain curl"
published: false
description: "No JavaScript, no API key, no sign-in. Which engines return real results to a script or an AI agent, and which hand you a challenge page."
tags: search, ai, webdev, api
cover_image: ../img/google-alternatives/03-script-test.png
---

**Disclosure first:** I build [flisk search](https://search.flisk.si), one of the engines in this test. The script is below so you can check me.

If your scraper, bot or AI agent got "banned from Google", this is the usual reason: Google's results page needs JavaScript, and unidentified traffic gets challenged. That is a fair choice for a human search box. It is a bad fit for programs. So I asked every engine the same thing a script would.

## The test

`curl` with a normal Chrome user agent, 3 queries, 3 runs each, 1 request per second, one laptop on a home connection, 2026-11-30. I recorded the status code, then opened one page per engine to see whether it held real results or a wall.

```bash
curl -s -o page.html -A "$CHROME_UA" -H "accept-language: en" \
  -w "%{http_code} %{time_total}s %{size_download}B\n" \
  "https://search.flisk.si/?q=sourdough+starter+recipe"
```

## The result

![Bar chart: only flisk search and Bing returned real results to a plain script](../img/google-alternatives/03-script-test.png)

Only two engines gave a plain request real results: Bing and flisk search. Google answered 200 but the page needs JavaScript. DuckDuckGo's HTML endpoint returned bot challenges, Brave rate-limited (429) and showed a JS challenge, Startpage and Mojeek showed challenge or captcha pages, Ecosia returned 403.

"No" does not mean those engines are bad. It means they protect a human search box from bots.

## What a script can do with flisk instead

A JSON API with no key:

```bash
curl -s "https://search.flisk.si/api/search?q=google+alternatives" | jq '.web[0]'
```

An MCP server at `/mcp` with 4 read-only tools (web search, places, reverse geocode, place details), so an AI assistant can call it directly:

```json
{ "mcpServers": { "flisk-search": { "url": "https://search.flisk.si/mcp" } } }
```

## Where flisk loses, honestly

- Cold queries take about 2 s (warm ones 0.1 to 0.2 s). Bing answered in about 0.2 s.
- No index of its own: quality follows its sources.
- Web results were empty on a few cold requests while I wrote this.
- Zero cookies, but not zero third-party requests (Google Fonts, favicons, map tiles).

## Be a good client

Use one request per second like I did, cache answers, and send a real `User-Agent` that says who you are. A free service stays free when clients behave.

*Previous: [7 search alternatives that still work](./01-banned-from-google-search-alternatives.md).*

Try it: <https://search.flisk.si>
