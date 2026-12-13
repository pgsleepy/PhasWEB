# PhasWEB

A Phasmophobia investigation journal for solo players and teams. Open the journal, choose the evidence count, and start marking clues. No account required.

## Run locally

Use Node.js 22.18+ and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm test` for the journal and room tests. For production, run `npm run build` and then `npm start`.

## During a contract

- Click a clue or its check mark to confirm it. Right-click or use the cross to rule it out. Repeat to undo.
- Choose **3 Evidence**, **2 Evidence** (Nightmare), or **1 Evidence** (Insanity). The filter accounts for hidden slots, guaranteed clues and The Mimic’s extra orbs.
- Below three evidence, combine clues with base speed, line-of-sight acceleration and observations. Quick checks come first, followed by hunt behavior, equipment tests and timing. Crossed-out names mark exclusions. Green names indicate a likely match.
- Choose **0 Sanity / 0 Evidence** for a behavior-first investigation. Compare speeds at the standard 100% setting, before sustained visual contact. Only orbs count in this mode. The Mimic can copy another ghost, so check the favorite room with night vision.
- List view shows movement, field tests and pace previews by default. Tap a speed to play footsteps at that pace. Tap again to stop or choose another speed to compare. For variable speeds, the buttons sample representative points across the range. The Mimic copies other ghosts, so use their previews. Open a ghost to pin it. Use the cross on a card to rule it out manually. **Ghost Guide** always shows the full roster.
- **Tools** includes incense and hunt cooldown timers plus a local tap timer that shows average seconds between footsteps and estimated movement speed. Start the incense timer when the ghost is affected. Start the cooldown timer when a hunt ends. The markers show typical minimums for natural hunts. Cursed hunts can invalidate a timing test.
- Switching modes retains findings. **Reset** starts a fresh case at the current difficulty. Solo findings live in browser storage.

## Play together

Choose **Multiplayer**, enter a name, and create a room. The new room starts with the creator’s solo findings and fresh timers. Click the room code in the header to copy an invite or manage players. Friends can also enter the code manually on the same host. Enable approval at creation to review requests.

A local preview address such as `127.0.0.1` works only on the same machine. To test locally, open a second browser profile or private window. For LAN play, use a server listening on the LAN and share its reachable address.

Everyone in the room shares difficulty, clues, observations, exclusions, pins, timers and resets. Search and layout stay personal. Leaving restores the solo journal. The host can transfer control or remove a player. Anyone with the code can request access, including removed players. Display names are self-selected.

## Hosting

Use one long-running Next.js process. The browser sends edits immediately and polls the same-origin `/api/room` endpoint every 1.5 seconds while connected. Independent edits merge by field. The last accepted change to the same field wins. Reconnection retries pending edits while the tab stays open.

There is no separate socket service, certificate configuration or database. Local HTTP works. Use ordinary HTTPS on public hosting and rate-limit room creation and joins before opening the service to heavy traffic.

Rooms live in process memory, support up to 12 participants and expire after 30 minutes without activity from an approved participant. Explicitly leaving as the last approved member closes the room. Restarts clear all rooms. Multiple replicas or serverless deployments need a shared store with atomic updates. Static hosting alone cannot run the multiplayer API.

## Data and assets

The 30 ghost records live in [ghosts.ts](phasweb-next/src/lib/ghosts.ts). See [December update notes](https://store.steampowered.com/news/app/739630/view/719049336226317374), the [evidence reference](https://www.gamesnews.gg/guides/phasmophobia-ghost-types-evidence-hunt-sanity-tells) and the [speed reference](https://davoltamedia.com/en/phasmophobia/ghosts). Field tests are clues and can depend on contract settings.

Original artwork generated with the built-in image generator is in [moonrise.webp](phasweb-next/public/moonrise.webp) and [portraits.webp](phasweb-next/public/portraits.webp). Portraits follow roster order across five columns. The illustrations are interpretive and do not predict the in-game ghost model.

[MIT license](LICENSE)

## Hunt blinks

Portraits use the [hunt timer sequences](https://phasmophobia.wattle.wiki/wiki/Hunt#Ghost_flickering). List and grid previews keep a faint silhouette between flashes so the row remains recognizable. Open a portrait to see the ghost disappear completely. **Blinks** pauses previews locally. Reduced-motion mode starts with previews off.

Phantom has long invisible gaps. Oni and Deogen both stay visible for much of the hunt, so compare how they move up close. Obake swaps portraits for [one blink at specific points](https://www.phasmopedia.com/en/ghosts/obake/) starting around seven seconds in. Each shift in the preview cycle borrows a different ghost’s portrait until the next blink. The Mimic uses a standard preview because its actual blinks depend on the ghost it copies.

## Footstep previews

The local clips in `phasweb-next/public/audio/` are converted mono excerpts of `footstep_wood_000.ogg` and `footstep_wood_001.ogg` from [Kenney Impact Sounds](https://cc0-sounds.exi.software/download/kenney_impactsounds/) (CC0). They stand in for the game audio. The Web Audio clock schedules alternating footsteps using the [community cadence model](https://phasmopedia.com/en/footsteps/) of `1 / speed - 0.075` seconds per step. This models steady speeds at the standard contract setting, without simulating acceleration or sound occlusion. Audio playback is local to the current tab.

See the wiki records for [The Twins](https://phasmophobia.wattle.wiki/wiki/The_Twins), [Obambo](https://phasmophobia.wattle.wiki/wiki/Obambo), [Dayan](https://phasmophobia.wattle.wiki/wiki/Dayan), [Deildegast](https://phasmophobia.wattle.wiki/wiki/Deildegast) and [Kormos](https://phasmophobia.wattle.wiki/wiki/Kormos).
