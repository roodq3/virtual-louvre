# Virtual Louvre

[简体中文](README.md) · **English**

Explore the Louvre in a desktop browser. Start with the *Mona Lisa* in Room 711 of the Denon Wing, walk through the galleries and step up to a work to see high-resolution images and read about it in English or Chinese. Use the museum map to jump to a gallery or search for a work by inventory number.

The project aims to reconstruct all three wings of the Louvre floor by floor. It is an independent project for art history and museum education with no affiliation to the Musée du Louvre.

## Quick start

Install Node.js 22.12 or later and run these commands from the repository root.

```sh
npm ci
npm run dev
```

Once the server starts, open the [Salle des États (Room 711)](http://localhost:3000/?room=711), [Greek Inscriptions (Room 171)](http://localhost:3000/?room=171), [Susa burial goods (Room 231, Case 3)](http://localhost:3000/?case=231-3) or the [collection catalogue](http://localhost:3000/?archive=all).

| Action | Keyboard and mouse |
| --- | --- |
| Enter the tour and look around | Click the scene to lock the pointer. Move the mouse to look around. |
| Walk or move faster | Use `W A S D` to walk. Hold `Shift` to move faster. |
| Inspect a work and return | Approach a work, aim at it and click or press `E`. Press `Esc` to return to the same spot. While walking, press `Esc` to release the pointer. |
| Navigate and browse | `M` opens the map, `R` opens tour routes and `C` lists works in the current room. |
| Compare with photographs | `P` opens a room photo or switches case views. `V` opens the photo album. |

## Museum coverage

**v2.128.0** includes 459 reachable destinations. Visitors can inspect 2,706 works across 137 galleries and landings. Destinations include stair landings and spaces that span multiple floors. Some locations still have only a floor plan outline, reference colours or photographs and need detailed reconstruction.

| Area | Levels | Destinations | Destinations with interactive works | Works to inspect |
| --- | --- | ---: | ---: | ---: |
| Denon | −1 to 1 | 94 | 43 | 552 |
| Sully | −1 to 2 | 177 | 77 | 1,111 |
| Richelieu | −1 to 2 | 187 | 17 | 1,043 |
| Hall Napoléon | −2 | 1 | 0 | 0 |
| **Total** | **−2 to 2** | **459** | **137** | **2,706** |

Figures come from the [room register](reports/Louvre-rooms.csv) and [display case register](reports/Louvre-cases.csv). The work count includes individual objects visitors can select in a scene or a display case photograph. A further 421 selected works are available only in the catalogue.

### Project checklist

Each task covers the entire museum. Tasks that still need work in some galleries remain unchecked.

- [x] Build floor maps and first-person navigation for all three wings and Hall Napoléon.
- [x] Integrate the collection snapshot so visitors can search records, browse a room and read bilingual entries.
- [ ] Starting with Room 711, check walls, doorways, ceiling heights and stairs floor by floor in Denon, Sully and Richelieu. Fill gaps in continuous walking routes.
- [ ] Compare each room with floor plans, photographs and measured artwork dimensions. Refine ceilings, floors, wall decoration, display case materials, lighting and shadows.
- [ ] Check positions, orientations and dimensions against inventory numbers and photographs of walls and cases. Place catalogue works in the scene once the evidence supports a location.
- [ ] Add available high-resolution images, detail views and individually written English and Chinese descriptions. Test selection, zoom and return for every exhibit.
- [ ] Test collisions, room transitions, image loading and performance on long visits across every floor. Update sources, image rights and verification records as displays change.

### Completed work

- [x] **Maps and access** — Generated walls, maps and collision areas from the museum’s floor plans and [checked access at all 459 arrival points](reports/Louvre-layout.csv). Some doors and stairs use prompts to switch scenes.
- [x] **Room 711 pilot** — Placed 38 works in the [Salle des États](src/rooms/states/), including the *Mona Lisa* and *The Wedding Feast at Cana*. Visitors can approach and inspect them.
- [x] **Interactive cases** — Added 40 interactive cases with 919 individually selectable objects. In [Room 231](src/rooms/susa/), visitors can walk around Cases 2 and 3 to inspect 68 and 60 individual models respectively. The photograph of Case 4 has 27 selectable objects.
- [x] **Collection search** — Indexed [250,769 records](reports/Louvre-coverage.csv) from the June 2025 Louvre collection snapshot. Of these, 31,152 include a room field.
- [x] **Location matching** — Matched 2,653 snapshot records to works in the same room using the collection identifier (ARK) and room number. The [28,499 records awaiting review](reports/Louvre-pending.csv) include historical display changes, so this figure cannot tell us how many objects are missing from today’s displays.
- [x] **Bilingual interpretation** — Added English and Chinese descriptions for [2,208 selected works](reports/Louvre-art.csv). [Research notes](research/) keep placement estimates, uncertainty and corrections separate from visitor text.
- [x] **Media management** — Organised [image manifests](resources/media/) by category with sources, credits and checksums. Look up an image by file path or ARK.

## Contributing

Start with the [gallery module index](src/rooms/README.md). Shared code covers [architecture and movement](src/core/), [collections and search](src/catalog/), [interface and navigation](src/ui/) and [reusable models](src/shared/). The [contributing guide](CONTRIBUTING.md) explains how to add a room, replace images and update the registers.

```sh
npm run media:find -- /art/0.jpg
npm run test:public
python3 tests/test_repository_paths.py
```

These commands look up an image, test the public edition and check references across directories. The full development test suite requires restored offline media. Keep the version, figures and checklists in both READMEs in sync when updating progress.

[Tour guide and release history](docs/TOUR.md) · [Room and collection registers](reports/) · [Sources and reconstruction evidence](SOURCES.md)

## Data and images

The repository includes **701** image files. The manifests link **32,738** more entries to museum images. The development server and `npm run preview` fetch these on demand. Network outages or changed museum URLs may leave some images unavailable. Online images may differ in resolution or cropping from the offline edition, especially the detail projected in Room 233 from image 7-1. Hosting the static build alone does not run Vite’s image service.

Collection text is available under the Etalab Open Licence. Each image has its own terms. See [third-party credits](public/THIRD-PARTY.txt) and the [museum’s terms](https://collections.louvre.fr/en/page/cgu). The public edition excludes offline packages, maintenance pages, comparison booklets and screenshots that bundle restricted images.

If you have a matching copy of `Louvre.html` and permission to use it, run `python3 scripts/restore_media.py ../Louvre.html` with Python 3.9 or later to restore the images. Full media and offline packaging require several GB of disk space.
