// The relief behind the maps: the IGR Map, made from the GEBCO 2026 Grid, as raster tiles in one
// PMTiles archive (zoom 0 to 8, whole world). The tile host answers only the origins on its CORS
// list: the published site and http://localhost:8000 (a preview on another port has no relief).
// The query is part of the key of the host's cache, which keeps an answer for a year: under the bare
// address it still holds one for the published site from before the site was on the list.

const ARCHIVE = "https://tiles.ikgm.net/gebco-2026-composite/r2/basemap.pmtiles?for=submvolc";
const MAX_ZOOM = 8;

export const BASE_CREDIT = 'Basemap: <a href="https://zenodo.org/records/21502174">IGR Map</a> (Ikegami 2026), from '
  + '<a href="https://doi.org/10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa">GEBCO 2026</a>';

// The relief has the same colours in both themes: shallow sea nearly white, land and deep sea dark. An
// outline shows on all of it when a dark line is drawn over a wider light one.
export const LINE = "#0b2137";
export const LINE_CASING = { color: "#fcfcfb", opacity: 0.75, fill: false, interactive: false };

/** The layer of the relief for a Leaflet map. The tiles repeat to the east and the west, so a map may
 *  be centred on any meridian. A screen with two (four) pixels per CSS pixel gets tiles one (two) zooms up. */
export function reliefLayer(options = {}) {
  const L = window.L;
  const archive = new window.pmtiles.PMTiles(ARCHIVE);
  const step = Math.max(0, Math.min(2, Math.round(Math.log2(window.devicePixelRatio || 1))));
  let warned = false;
  const Relief = L.GridLayer.extend({
    createTile(coords, done) {
      const img = document.createElement("img");
      img.alt = "";
      const z = coords.z + step, n = 2 ** z;
      archive.getZxy(z, ((coords.x % n) + n) % n, coords.y).then((tile) => {
        if (!tile) return done(null, img);
        const url = URL.createObjectURL(new Blob([tile.data]));
        const end = (err) => { URL.revokeObjectURL(url); done(err, img); };
        img.onload = () => end(null);
        img.onerror = () => end(new Error(`unreadable tile ${z}/${coords.x}/${coords.y}`));
        img.src = url;
      }).catch((err) => {
        if (!warned) console.error("The relief of the map could not be loaded:", err);
        warned = true;
        done(err, img);
      });
      return img;
    },
  });
  return new Relief({
    tileSize: 256 / 2 ** step, maxNativeZoom: MAX_ZOOM - step, attribution: BASE_CREDIT,
    bounds: [[-85.06, -Infinity], [85.06, Infinity]], ...options,
  });
}
