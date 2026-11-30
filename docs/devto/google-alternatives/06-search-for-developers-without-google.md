---
title: "Searching as a Developer Without Google: Stack Overflow, GitHub, HN and arXiv in One Query"
published: false
description: "Most dev questions are answered on five sites. A search box that queries them together, and when you still need a general engine."
tags: webdev, productivity, programming, search
cover_image: ../img/google-alternatives/06-one-box.png
---

**Disclosure first:** I build [flisk search](https://search.flisk.si).

Think about where your last ten dev searches ended. Likely Stack Overflow, GitHub, Hacker News, Wikipedia, maybe an arXiv paper. flisk search queries those sources live and ranks them together, so one query replaces five tabs.

![One query fans out to Wikipedia, HN, GitHub, Stack Overflow, arXiv](../img/google-alternatives/06-one-box.png)

## Queries that work well

- `bun test mock fetch` (Stack Overflow, GitHub issues)
- `Show HN sqlite` (Hacker News)
- `attention is all you need` (arXiv, Wikipedia)
- `cloudflare workers cold start` (mixed)

## Queries that don't

Shopping, local news and anything that lives on a small blog. With no index of its own, flisk can't find what its sources don't carry. For those, keep Bing, Brave or Startpage one click away.

## Tip: let the AI overview skim for you

The AI overview streams a short answer with numbered citations. Click the numbers and read the source before trusting it.

## Set it up

Add `https://search.flisk.si/?q=%s` as a custom search engine, then assign a keyword like `d` so `d bun test` searches it from the address bar.

Try it: <https://search.flisk.si>
