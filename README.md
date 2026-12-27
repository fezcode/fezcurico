<h1 align="center">fez-cursors</h1>

<p align="center">
  Four animated mouse pointer packs for Windows.<br>
  All 17 pointers in every pack, sharp up to 4K, and each one moves.
</p>

<p align="center">
  <img src="docs/banner.webp" width="880" alt="The Shard, Pinwheel, Koi and Dewdrop arrows, animated side by side">
</p>

<p align="center">
  <a href="#the-packs">Packs</a> &nbsp;&middot;&nbsp;
  <a href="#install">Install</a> &nbsp;&middot;&nbsp;
  <a href="#every-pointer">Every pointer</a> &nbsp;&middot;&nbsp;
  <a href="#uninstall">Uninstall</a> &nbsp;&middot;&nbsp;
  <a href="#build">Build</a>
</p>

## The packs

### Shard

A cut-crystal spike. Color and light travel across its faces, and a turning gem shows when Windows is busy.

<img src="docs/shard.webp" width="880" alt="All 17 Shard pointers, animated, on light and dark backgrounds">

### Pinwheel

Folded paper in bright flat colors. The arrow is a paper plane and busy is a spinning pinwheel.

<img src="docs/pinwheel.webp" width="880" alt="All 17 Pinwheel pointers, animated, on light and dark backgrounds">

### Koi

The arrow is a koi that swims in place. A lotus opens on links, and two koi circle while you wait.

<img src="docs/koi.webp" width="880" alt="All 17 Koi pointers, animated, on light and dark backgrounds">

### Dewdrop

A glass drop filled with warm liquid that sloshes and bubbles. It fills and empties when busy.

<img src="docs/dewdrop.webp" width="880" alt="All 17 Dewdrop pointers, animated, on light and dark backgrounds">

Every shape has a light and a dark outline, so it shows up on any background.

## Install

You need Windows 10 or 11. No admin rights.

1. [Download the ZIP](https://github.com/fezcode/fez-cursors/archive/refs/heads/main.zip) and extract it.
2. Double-click **install-pointers.cmd**.
3. Choose a pack.

Or from a terminal:

```powershell
git clone https://github.com/fezcode/fez-cursors
cd fez-cursors
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Pack Koi
```

`-Pack` takes `Shard`, `Pinwheel`, `Koi` or `Dewdrop`. Use `-NoSwitch` to add the packs without changing your current pointers.

The script copies the pointers to `%LOCALAPPDATA%\fez-cursors`, adds all four packs to Mouse Properties and saves the pointers you use now. It only changes your own user account.

**To switch packs later**, run it again, or go to **Settings > Bluetooth & devices > Mouse > Additional mouse settings > Pointers**.

**To try them first**, open `docs/preview.html` from the extracted folder in a browser. Your mouse becomes whichever pointer you hover over.

## Every pointer

| | Shard | Pinwheel | Koi | Dewdrop |
|:--|:-:|:-:|:-:|:-:|
| Normal select | <img src="docs/pointers/shard-arrow.webp" width="48" height="48" alt="Shard: Normal select"> | <img src="docs/pointers/pinwheel-arrow.webp" width="48" height="48" alt="Pinwheel: Normal select"> | <img src="docs/pointers/koi-arrow.webp" width="48" height="48" alt="Koi: Normal select"> | <img src="docs/pointers/dewdrop-arrow.webp" width="48" height="48" alt="Dewdrop: Normal select"> |
| Help select | <img src="docs/pointers/shard-help.webp" width="48" height="48" alt="Shard: Help select"> | <img src="docs/pointers/pinwheel-help.webp" width="48" height="48" alt="Pinwheel: Help select"> | <img src="docs/pointers/koi-help.webp" width="48" height="48" alt="Koi: Help select"> | <img src="docs/pointers/dewdrop-help.webp" width="48" height="48" alt="Dewdrop: Help select"> |
| Working in background | <img src="docs/pointers/shard-working.webp" width="48" height="48" alt="Shard: Working in background"> | <img src="docs/pointers/pinwheel-working.webp" width="48" height="48" alt="Pinwheel: Working in background"> | <img src="docs/pointers/koi-working.webp" width="48" height="48" alt="Koi: Working in background"> | <img src="docs/pointers/dewdrop-working.webp" width="48" height="48" alt="Dewdrop: Working in background"> |
| Busy | <img src="docs/pointers/shard-busy.webp" width="48" height="48" alt="Shard: Busy"> | <img src="docs/pointers/pinwheel-busy.webp" width="48" height="48" alt="Pinwheel: Busy"> | <img src="docs/pointers/koi-busy.webp" width="48" height="48" alt="Koi: Busy"> | <img src="docs/pointers/dewdrop-busy.webp" width="48" height="48" alt="Dewdrop: Busy"> |
| Precision select | <img src="docs/pointers/shard-precision.webp" width="48" height="48" alt="Shard: Precision select"> | <img src="docs/pointers/pinwheel-precision.webp" width="48" height="48" alt="Pinwheel: Precision select"> | <img src="docs/pointers/koi-precision.webp" width="48" height="48" alt="Koi: Precision select"> | <img src="docs/pointers/dewdrop-precision.webp" width="48" height="48" alt="Dewdrop: Precision select"> |
| Text select | <img src="docs/pointers/shard-text.webp" width="48" height="48" alt="Shard: Text select"> | <img src="docs/pointers/pinwheel-text.webp" width="48" height="48" alt="Pinwheel: Text select"> | <img src="docs/pointers/koi-text.webp" width="48" height="48" alt="Koi: Text select"> | <img src="docs/pointers/dewdrop-text.webp" width="48" height="48" alt="Dewdrop: Text select"> |
| Handwriting | <img src="docs/pointers/shard-handwriting.webp" width="48" height="48" alt="Shard: Handwriting"> | <img src="docs/pointers/pinwheel-handwriting.webp" width="48" height="48" alt="Pinwheel: Handwriting"> | <img src="docs/pointers/koi-handwriting.webp" width="48" height="48" alt="Koi: Handwriting"> | <img src="docs/pointers/dewdrop-handwriting.webp" width="48" height="48" alt="Dewdrop: Handwriting"> |
| Unavailable | <img src="docs/pointers/shard-unavailable.webp" width="48" height="48" alt="Shard: Unavailable"> | <img src="docs/pointers/pinwheel-unavailable.webp" width="48" height="48" alt="Pinwheel: Unavailable"> | <img src="docs/pointers/koi-unavailable.webp" width="48" height="48" alt="Koi: Unavailable"> | <img src="docs/pointers/dewdrop-unavailable.webp" width="48" height="48" alt="Dewdrop: Unavailable"> |
| Vertical resize | <img src="docs/pointers/shard-resize-vertical.webp" width="48" height="48" alt="Shard: Vertical resize"> | <img src="docs/pointers/pinwheel-resize-vertical.webp" width="48" height="48" alt="Pinwheel: Vertical resize"> | <img src="docs/pointers/koi-resize-vertical.webp" width="48" height="48" alt="Koi: Vertical resize"> | <img src="docs/pointers/dewdrop-resize-vertical.webp" width="48" height="48" alt="Dewdrop: Vertical resize"> |
| Horizontal resize | <img src="docs/pointers/shard-resize-horizontal.webp" width="48" height="48" alt="Shard: Horizontal resize"> | <img src="docs/pointers/pinwheel-resize-horizontal.webp" width="48" height="48" alt="Pinwheel: Horizontal resize"> | <img src="docs/pointers/koi-resize-horizontal.webp" width="48" height="48" alt="Koi: Horizontal resize"> | <img src="docs/pointers/dewdrop-resize-horizontal.webp" width="48" height="48" alt="Dewdrop: Horizontal resize"> |
| Diagonal resize 1 | <img src="docs/pointers/shard-resize-diagonal-1.webp" width="48" height="48" alt="Shard: Diagonal resize 1"> | <img src="docs/pointers/pinwheel-resize-diagonal-1.webp" width="48" height="48" alt="Pinwheel: Diagonal resize 1"> | <img src="docs/pointers/koi-resize-diagonal-1.webp" width="48" height="48" alt="Koi: Diagonal resize 1"> | <img src="docs/pointers/dewdrop-resize-diagonal-1.webp" width="48" height="48" alt="Dewdrop: Diagonal resize 1"> |
| Diagonal resize 2 | <img src="docs/pointers/shard-resize-diagonal-2.webp" width="48" height="48" alt="Shard: Diagonal resize 2"> | <img src="docs/pointers/pinwheel-resize-diagonal-2.webp" width="48" height="48" alt="Pinwheel: Diagonal resize 2"> | <img src="docs/pointers/koi-resize-diagonal-2.webp" width="48" height="48" alt="Koi: Diagonal resize 2"> | <img src="docs/pointers/dewdrop-resize-diagonal-2.webp" width="48" height="48" alt="Dewdrop: Diagonal resize 2"> |
| Move | <img src="docs/pointers/shard-move.webp" width="48" height="48" alt="Shard: Move"> | <img src="docs/pointers/pinwheel-move.webp" width="48" height="48" alt="Pinwheel: Move"> | <img src="docs/pointers/koi-move.webp" width="48" height="48" alt="Koi: Move"> | <img src="docs/pointers/dewdrop-move.webp" width="48" height="48" alt="Dewdrop: Move"> |
| Alternate select | <img src="docs/pointers/shard-alternate.webp" width="48" height="48" alt="Shard: Alternate select"> | <img src="docs/pointers/pinwheel-alternate.webp" width="48" height="48" alt="Pinwheel: Alternate select"> | <img src="docs/pointers/koi-alternate.webp" width="48" height="48" alt="Koi: Alternate select"> | <img src="docs/pointers/dewdrop-alternate.webp" width="48" height="48" alt="Dewdrop: Alternate select"> |
| Link select | <img src="docs/pointers/shard-link.webp" width="48" height="48" alt="Shard: Link select"> | <img src="docs/pointers/pinwheel-link.webp" width="48" height="48" alt="Pinwheel: Link select"> | <img src="docs/pointers/koi-link.webp" width="48" height="48" alt="Koi: Link select"> | <img src="docs/pointers/dewdrop-link.webp" width="48" height="48" alt="Dewdrop: Link select"> |
| Location select | <img src="docs/pointers/shard-location.webp" width="48" height="48" alt="Shard: Location select"> | <img src="docs/pointers/pinwheel-location.webp" width="48" height="48" alt="Pinwheel: Location select"> | <img src="docs/pointers/koi-location.webp" width="48" height="48" alt="Koi: Location select"> | <img src="docs/pointers/dewdrop-location.webp" width="48" height="48" alt="Dewdrop: Location select"> |
| Person select | <img src="docs/pointers/shard-person.webp" width="48" height="48" alt="Shard: Person select"> | <img src="docs/pointers/pinwheel-person.webp" width="48" height="48" alt="Pinwheel: Person select"> | <img src="docs/pointers/koi-person.webp" width="48" height="48" alt="Koi: Person select"> | <img src="docs/pointers/dewdrop-person.webp" width="48" height="48" alt="Dewdrop: Person select"> |

## Uninstall

Double-click **uninstall-pointers.cmd**, or run `uninstall.ps1`. The pointers you had before come back. If you've since moved to another scheme, that one stays.

## Sizes

Every file holds the pointer at 32, 40, 48, 56, 64, 96 and 128 pixels, each drawn for that size. That covers display scaling from 100% to 400% at the normal pointer size. If you raise the size in **Settings > Accessibility > Mouse pointer and touch** past 128 pixels, Windows enlarges the largest version and it looks softer.

Some games and apps draw their own pointer, so these won't show there.

## Build

The pointers are drawn by code in [`src/art.js`](src/art.js). With Node.js 20 or later:

```powershell
npm install
npm run build              # all packs, about a minute
node build.mjs koi         # one pack
node build.mjs koi arrow   # one pointer
npm run previews           # the pictures on this page
npm test
```

The tests have Windows load every pointer at every size, and run the install scripts against a temporary registry key. They don't change your pointers.

## License

[MIT](LICENSE)
