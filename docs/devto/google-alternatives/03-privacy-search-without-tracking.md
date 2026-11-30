---
title: "Leaving Google Search for Privacy: A Four-Step Ladder (and What Each Step Really Changes)"
published: false
description: "You don't have to jump from Google to nothing. Four steps from logged-in Google to engines that set no cookies, with the honest limits of each."
tags: privacy, security, productivity, webdev
cover_image: ../img/google-alternatives/05-privacy-ladder.png
---

**Disclosure first:** I build [flisk search](https://search.flisk.si), one of the options below. I note its limits too.

Many people leave Google search not because of a ban but because they want less tracking. "Private search" is a spectrum, so here is a ladder. Each step trades some convenience for less tying of searches to you.

![Four steps from logged-in Google to engines with no cookies](../img/google-alternatives/05-privacy-ladder.png)

## Step 1: logged-in Google

Searches can be linked to your account. Easy, personalised, the most tied to you.

## Step 2: same engine, logged out

Sign out or use a private window. You drop the account link, but the engine still sees your IP address and sets cookies. A small step, no new tool needed.

## Step 3: a masked proxy

**Startpage** shows Google results without sending your identity to Google. You keep results close to Google quality. You trust Startpage instead of Google.

## Step 4: a different index or aggregator

- **Brave Search** and **Mojeek** run their own indexes, with no tracking claimed by each project. Smaller indexes can mean thinner results on rare queries.
- **DuckDuckGo** is privacy-first and leans mostly on Bing plus its own sources.
- **flisk search** sets 0 cookies on the first response, needs no account, and ranks results from public sources (Wikipedia, Hacker News, GitHub, Stack Overflow, arXiv, OpenStreetMap). It is not tracker-free: it loads Google Fonts, favicons and map tiles from third parties. It has no index of its own, and cold queries take about 2 s.

## What no engine fixes

- Your **browser** and **IP address** still identify you. A VPN or Tor changes that, a search engine does not.
- **Clicking a result** sends you to a site with its own trackers.
- **Your default search is the setting that matters.** If it silently reverts to Google, nothing above helps. Check it after browser updates.

## A sensible setup

Make a private engine your default, keep Google for the rare query it does better (use a private window), and pick one engine per need rather than hunting for a perfect one.

*Series: [7 alternatives that still work](./01-banned-from-google-search-alternatives.md), [testing engines with curl](./02-google-blocks-scripts-search-api-for-agents.md).*

Try it: <https://search.flisk.si>
