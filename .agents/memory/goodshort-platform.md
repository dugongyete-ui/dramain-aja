---
name: GoodShort Platform Integration
description: GoodShort is now the only visible platform; 10 old platforms hidden from UI but code preserved. Key API quirks and architecture decisions.
---

## Decision
GoodShort is set as default platform in PlatformContext and the only option shown in PlatformSwitcher and ExploreScreen. Old 10 platforms (freereels, dramabox, radreel, dotdrama, dramadash, flickreels, melolo, netshort, meloshort, reelshort) are kept in code but not shown in UI.

**Why:** User wants a single clean platform showing only free-streaming content. GoodShort is the only provider with both browse + HLS stream free of charge.

## GoodShort API
- Base: `https://goodshort.goodbos.online`
- Nav: `GET /nav?lang=in` → channels list (cached in-memory)
- Home: `GET /home?lang=in&channelId=X&page=N&size=20` → drama list
- Episode: `GET /episode/?bookId=X&ep=N` → HLS URL in `data.list[0].cdnList[0].videoPath`
- **Critical:** Requires `Referer: https://goodshort.goodbos.online/` header on video requests
- Known channels: channelId=-1 (Tren), channelId=563 (Terbaru), channelId=-3 (Ranking)

## Video Playback
- expo-video supports `headers` on VideoSource: `{ uri: url, headers: { Referer: '...' } }`
- No separate detail endpoint — pass all drama data via navigation params
- Episodes generated as array 1..chapterCount (no episode list endpoint)

## Architecture
- DetailScreen: receives (bookId, title, cover, chapterCount) from navigation params
- WatchScreen: fetches /episode/ for each episode on demand, auto-advance on playToEnd
- CategoryScreen: uses fetchGoodshortByCategory(key, page) with channelId map
- No search endpoint available (free tier limitation)

## How to apply
When adding new features or fixing GoodShort bugs, remember that navigation params carry all drama metadata since there's no detail API. Always pass Referer header for video playback.
