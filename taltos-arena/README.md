# Táltos Aréna

Interaktív verekedős játék TikTok LIVE-hoz. A nézők ajándékai indítják a mozdulatokat.

## Indítás

Node.js 20 vagy újabb kell hozzá.

```bash
npm install
npm start                    # csak próbamód
npm start -- felhasznalonev  # élő adás, @ nélkül
```

- Próba: http://localhost:8787/
- Adáshoz: http://localhost:8787/?live

Az adáshoz való címet add hozzá böngészőforrásként (1080×1920) az OBS-ben vagy a TikTok LIVE Studióban.

## Szabályok

| Ajándék értéke | Mozdulat |
|---|---|
| 1 érmétől | Vágás |
| 5 érmétől | Rúgás |
| 20 érmétől | Kardtánc |
| 99 érmétől | Pengesugár (két sugár találkozásakor párbaj) |
| 500 érmétől | Ébredés (átmeneti másfélszeres sebzés) |
| 1000 érmétől | Égszakadás |

- Egy darab ajándék értéke választja ki a mozdulatot, a darabszám a sebzést szorozza.
- Chat: `1` vagy `fagy`, illetve `2` vagy `tűz` választ oldalt. Aki nem választ, a gyengébb oldalra kerül.
- 300 lájk vagy egy követés gyógyít.

Az értékek az `index.html` `MOVES` táblájában állíthatók.

## Tudnivalók

- A `tiktok-live-connector` nem hivatalos csatlakozó, a TikTok változásai miatt leállhat.
- Korlátozás esetén saját Euler Stream kulcs adható meg az `EULER_API_KEY` környezeti változóban.
- A szerver csak a saját gépről érhető el.
- Teszt: `npm test`
