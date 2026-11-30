---
title: "The Cheapest AI Code Sandbox in 2026 (Only Ones That Actually Ran)"
published: false
description: "Seven sandboxes ranked by list price per hour and per month, using only providers that completed a real end-to-end run. Plus why active-CPU billing changes the math."
tags: ai, devops, opensource, cloud
cover_image: ../img/sandboxes/c1-hero.png
---

**TL;DR:** Of seven sandboxes that completed a real end-to-end run, Upstash Box had the lowest list price at $0.100 per hour (2 vCPU / 4 GB). Vercel Sandbox had the highest at $0.341 at most. List price is not your bill, so read the active-CPU section before you pick.

"Cheapest" lists are usually built from pricing pages. This one only ranks providers where [Fleet](https://github.com/flisk-sh/fleet) started a pod, ran commands and files, and stopped it on a real account.

![Seven sandbox providers ranked by price](../img/sandboxes/c1-hero.png)

## Per hour

Prices are list prices for 2 vCPU / 4 GB per hour, read on 2026-11-12.

![Bar chart from cheapest to most expensive](../img/sandboxes/c2-price.png)

## Per month, if it never stops

Multiplying list price by 720 hours gives an upper bound for a sandbox that runs the whole month:

![Monthly cost at list price for six providers](../img/sandboxes/c3-month.png)

| Provider | Per hour | 720 h |
|---|---|---|
| Upstash Box | $0.100 | $72 |
| Freestyle | $0.132 | $95 |
| Daytona / E2B / Blaxel | $0.166 | $120 |
| Tensorlake | $0.200 | $144 |
| Vercel Sandbox | $0.341 at most | $246 |

This is plain arithmetic on list prices, not a measured bill.

## Why list price is not your bill

![List price versus active-CPU billing](../img/sandboxes/c4-active.png)

- **Upstash Box** and **Tensorlake** bill on active CPU: an idle sandbox costs less.
- **Vercel Sandbox** bills CPU only while busy, so $0.341 is a ceiling.
- Free-plan limits matter too: Tensorlake caps a sandbox at 1 vCPU / 1 GB, Vercel Hobby sandboxes last 45 minutes, E2B's free team gives 1-hour sessions.

## Let the cheapest one win automatically

Send several provider keys to Fleet and it starts the pod on the cheapest, moving to the next if it fails:

```bash
curl -X POST https://fleet.flisk.si/v1/pods \
  -H "Authorization: Bearer fleet_..." \
  -H "X-Daytona-Key: ..." \
  -d '{"cpu":2,"ram":4}'
```

## What this list does not tell you

Speed, cold-start time and reliability over weeks were not measured. Providers that need a card, were down, or are invitation-only are not ranked.

*Disclosure: I work on Fleet.* Source: <https://github.com/flisk-sh/fleet>
