---
title: "Find a Place Without Google Maps: Web Results and OpenStreetMap in One Search Box"
published: false
description: "Looking for a cafe, a pharmacy or a street without Google? One box that returns web results and OpenStreetMap places together."
tags: openstreetmap, search, productivity, webdev
cover_image: ../img/google-alternatives/06-one-box.png
---

**Disclosure first:** I build [flisk search](https://search.flisk.si). It is not a full Google Maps replacement, and I say where below.

Most "Google alternative" lists stop at web search. But when Google is the thing you lost, you also lose "open now near me". The open alternative is OpenStreetMap (OSM), a community-built map.

![One query fans out to several sources, results page shows web list, places and an AI overview](../img/google-alternatives/06-one-box.png)

## What you get

flisk search puts web results and OSM places (via Photon) on the same results page, with an AI overview that cites numbered sources. No account, 0 cookies on the first response.

## Try these queries

- `pharmacy near Kyiv Railway Station`
- `bakery Lyon 2e`
- `Stack Overflow vs GitHub Discussions` (web only, no map needed)

For a place, open its details to see website, phone and opening hours where OSM has them.

## Where it falls short

- OSM data is only as good as its contributors: opening hours and reviews are thinner than Google's. There are no photos or star ratings.
- No turn-by-turn navigation on the results page. For routes, use an OSM-based router.
- Map tiles load from OpenStreetMap servers, so this is not zero third-party requests.

## For developers

The same places lookup is available to AI assistants through the MCP endpoint at `https://search.flisk.si/mcp` (tools: web, places, reverse geocode, place details).

Try it: <https://search.flisk.si>
