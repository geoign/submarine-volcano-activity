"""Project Natural Earth bathymetry polygons as a Web Mercator SVG.
Use python tools/make_ocean.py ne_10m_bathymetry_all.zip > ocean.svg,
then render the SVG at 4096 px as assets/ocean.webp (quality 88).
This generalised overview is for orientation only. Requires pyshp and shapely.
"""
import io
import json
import math
import sys
import zipfile
from pathlib import Path

import shapefile
from shapely.geometry import shape


def ring(points):
    def coord(lon, lat):
        rad = math.radians(min(85.05113, max(-85.05113, lat)))
        return round((lon + 180) * 4096 / 360, 1), round(2048 * (1 - math.asinh(math.tan(rad)) / math.pi), 1)
    return 'M' + ' '.join('%g,%g' % coord(x, y) for x, y in points) + 'Z'


def main(path):
    print('<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="4096" viewBox="0 0 4096 4096">')
    print('<title>Ocean depth bands and land. Made with Natural Earth.</title>')
    print('<rect width="4096" height="4096" fill="#38879b"/>')
    with zipfile.ZipFile(path) as archive:
        layers = {200: '#2e758e', 1000: '#266782', 2000: '#205974', 3000: '#194b67',
                  4000: '#123f5c', 5000: '#0e344f', 6000: '#092941', 7000: '#072237'}
        for depth, colour in layers.items():
            name = next(n for n in archive.namelist() if n.endswith('_%d.shp' % depth))
            reader = shapefile.Reader(shp=io.BytesIO(archive.read(name)))
            print('<g fill="%s" stroke="#9edbe2" stroke-width="0.85" stroke-opacity=".22" fill-rule="evenodd">' % colour)
            for item in reader.iterShapes():
                geo = shape(item.__geo_interface__).simplify(.053, preserve_topology=True)
                for g in getattr(geo, 'geoms', [geo]):
                    if not g.is_empty and g.area > 0.008:
                        print('<path d="' + ring(g.exterior.coords) + ''.join(ring(h.coords) for h in g.interiors) + '"/>')
            print('</g>')
    land = Path(__file__).resolve().parents[1] / 'assets' / 'land.json'
    print('<g fill="#486474" stroke="#95b4bf" stroke-width="1.5" stroke-opacity=".45" fill-rule="evenodd">')
    for polygon in json.loads(land.read_text(encoding='utf8')):
        print('<path d="' + ''.join(map(ring, polygon)) + '"/>')
    print('</g></svg>')


if __name__ == '__main__':
    main(sys.argv[1])
