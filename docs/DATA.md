# Data dictionary

All tables are under `db/`, in three parts:

- `db/aoi.geojson`, `db/areas.csv`, `db/crosswalk.csv`, `db/index.json`, `db/meta.json`: the
  author's areas of interest and the index of the site, which ties both records to them
  (see [The areas](#the-areas)). Built by `tools/import_aoi.py` and `tools/build_site.py`.
- `db/legacy/`: the archive of the first monitoring system, 2013-04 to 2026-11, frozen. Its tables
  are described in the sections from `volcanoes.csv` to `legacy/index.json`; paths there are
  relative to `db/legacy/`.
- `db/live/`: the record of the current monitoring system, which runs on Google Earth Engine and
  rewrites this folder after each scheduled run (daily from 2026-12-03; twice a week before). See [The live part](#the-live-part).

The records keep the zone ids they were made with. Where a zone is shown is said by
`crosswalk.csv` only, so a new version of the areas changes that table and nothing else.

CSV files are UTF-8 without a byte-order mark, comma separated, with a header row and RFC 4180
quoting. Dates are `YYYY-MM-DD`, times are UTC as `YYYY-MM-DDTHH:MM`. An empty cell means "not
measured" or "does not apply"; a measured zero is written `0`.

Identifiers

- `volcano_id`: the target of the monitoring system. `GVP<number>` for a volcano of the
  Smithsonian's Global Volcanism Program, `CAL<n>` for a submarine caldera of the author's
  caldera list (a few of them also carry the GVP number of the volcano they belong to),
  `IR-<name>` for a site taken from the InterRidge Vents Database.
- `zone_id`: `<volcano_id>-<letter>` for a high-resolution monitoring zone (`-A` the main zone,
  `-B`, `-C` further vents or cones, `-W` a wide zone round the whole edifice or caldera),
  `W-<volcano_id>` for the low-resolution zone. A trailing `-LS` in the pass tables marks a pass
  that was read on the Landsat grid of the same zone. Such passes exist up to 2025-11-11 only:
  the hindcast read Landsat for every zone, the monitoring system reads it only where Sentinel-2
  does not image.
- `episode_id`: `<zone_id>_<YYYYMMDD of the first alert>`. An episode id can change when the
  screening rules change and the alerts of a zone are grouped anew.
- `area_id`: an area of the site. For a polygon of the areas of interest, its name in lower case
  with every run of other characters replaced by `-` (`hunga-tonga-hunga-ha-apai`), or `fid-<n>`
  for a polygon without a name; the live monitor names its zones the same way. For a volcano of
  the archive that lies in no polygon, its `volcano_id`.

## volcanoes.csv

One row per volcano (204).

| Column | Meaning |
|---|---|
| `volcano_id` | See above |
| `gvp_number` | Volcano number of the GVP, empty where there is none |
| `name`, `name_ja` | Name in English (GVP spelling where it has one) and, where established, in Japanese |
| `country` | Country as the GVP gives it |
| `lat`, `lon` | Position of the main zone centre, decimal degrees (WGS 84) |
| `depth_class` | Depth of the vent or summit: `lt200`, `200-500`, `500-1000` (metres), `near_surface` (vent near the sea surface), `near_surface_island` (land inside the caldera), `unknown` |
| `coverage` | High-resolution sensors that image the volcano: `s2+landsat`, `s2`, `landsat`, or `lowres_only` |
| `tiers` | `highres+lowres` or `lowres` |
| `baseline_class` | How alerts are decided: `quiet` (fixed thresholds), `frequent` or `persistent` (against the zone's own history) |
| `n_zones` | Number of high-resolution zones |
| `first_pass`, `last_pass` | First and last high-resolution pass in the database |
| `n_passes`, `n_usable` | High-resolution passes, and those with the sea visible (class A or B) |
| `lowres_days` | Days of the low-resolution record with the sea visible |
| `n_<class>` | Number of episodes of each class |
| `n_human_reviewed` | Number of episodes the author has reviewed |
| `top_class` | The most significant class among the volcano's episodes |
| `last_activity` | End of the latest episode of class `known`, `likely` or `possible` |
| `summary_en`, `summary_ja` | Short summary of the record, written from the review reports |

## zones.csv

| Column | Meaning |
|---|---|
| `zone_id`, `volcano_id` | See above |
| `tier` | `highres` or `lowres` |
| `name` | Name of the zone (partly in Japanese) |
| `kind` | What the zone covers |
| `lat`, `lon`, `radius_km` | Centre and radius of the circle |
| `sensors` | `s2+landsat`, `s2`, `landsat` or `lowres` |

## episodes.csv

One row per episode. A high-resolution episode is a run of alert passes (level L2 or L3) of one
zone with no more than 21 days between neighbours; the passes of both sensors count together. A
low-resolution episode is a run of alert days of the survey in Sentinel-3 OLCI. Its numbers come
from that survey alone; the review of an episode also used the VIIRS and MODIS passes of the days
around it, and a review note or a volcano summary may give a larger area seen by those sensors.

| Column | Meaning |
|---|---|
| `episode_id`, `volcano_id`, `zone_id` | See above |
| `tier` | `highres` or `lowres` |
| `source` | `hindcast2` (hindcast of the archives, 2013-04 to 2025-11-11), `monitor` (the monitoring system's own store, from 2025-11-12), `olci_survey` (low-resolution survey, 2017-11 on) |
| `start`, `end` | First and last alert day |
| `n_detect` | High resolution: alert passes. Low resolution: days on which the largest patch of discoloured water lay within 5 km of the zone centre |
| `n_seen` | High resolution: usable passes between start and end. Low resolution: days with the sea visible |
| `n_l3` | Passes (days) of level L3 |
| `phenomena` | Reasons of the alerts, joined by `+`: `dw` discoloured water, `fl` floating matter, `nl` new land, `th` hot pixels, `sc` water colour of the whole zone, `ap` airborne band. Low resolution: `dw` only (the survey's indicator of bright patches answers to cloud and is not carried over) |
| `max_dw_km2` | Largest area of discoloured water on one pass (low resolution: on a day with the patch at the vent) |
| `max_fl_km2`, `max_nl_km2` | Largest area of floating matter and of new land |
| `colour` | Most frequent colour class of the discoloured water: `green`, `cyan`, `brown`, `white`, `none` |
| `median_dist_km` | Median distance of the centroid of the discoloured water from the zone centre (low resolution: smallest distance) |
| `sensors` | `Sentinel-2`, `Landsat`, `Landsat+Sentinel-2` or `OLCI` |
| `peak` | The strongest pass (as `<zone>_<YYYYMMDDTHHMM>_<satellite>`) or, at low resolution, the peak day |
| `class` | Public class, see below |
| `review_status` | Who looked at the episode: `human-reviewed` (the author judged it from the images), `ai-reviewed` (AI-assisted review only), `automatic` (nobody looked at the episode: screening and a date match only, or a decision taken for a whole zone). With the basis `ai_review_partial` the AI-assisted review saw only some of the alert passes |
| `reviewed_at` | Day of the author's review, for `human-reviewed`. Passes added to the episode after that day were not part of the review |
| `basis` | Where the class comes from: `catalogue` (date match with an eruption period), `ai_review` (AI-assisted review of the episode's passes), `ai_review_partial` (the review saw only some of this episode's alert passes: in the archive it was the review of an overlapping episode of the first hindcast, or of an earlier state of the monitor's list, and its note may describe other days; in the live part the AI review has not yet looked at the later passes), `rule` (place with a usual feature, or the usual volcanic discoloured water of the volcano), `lead_review` (conclusion of the review report), `owner` (the author's verdict; in the live part also a verdict the author gave in the review of an archive episode on the same image, which the episode's `curation_en` names). Empty for `unreviewed` |
| `cause` | For `nonvolcanic`: `cloud`, `cloud_shadow`, `sun_glint`, `reef_or_shoal`, `land_or_surf`, `land_or_ice`, `bloom`, `sediment_plume`, `ship_wake`, `sensor_artifact`, `neighbour_eruption`, `persistent` (the usual appearance of the place), `other` |
| `interest` | Interest given by the first-pass review, 0 (dismissed) to 3; how much the episode deserved a second look, not a verdict |
| `known_ref` | The eruption period the episode was matched to: `GVP <kind> <start>..<end>` with the dates of the catalogue, or `Own event list <start>..<end>`. It stays when the author's review gave the episode another class: the dates overlap, and the author judged what the passes show |
| `prior_reports` | What was checked against earlier reports, with the date of the check. For a volcano that has a page in the Japan Coast Guard's database: a digest, made for this database, of what that database has from 14 days before the episode to 14 days after it (see `jcg_observations.csv`), with the pages and the day they were used. "No record" comes with the span of the records used, since a table of the source can begin late and end before the episode. Empty: nothing was checked |
| `image` | Path of a review sheet under the image base (low-resolution episodes that were reviewed) |
| `note_en`, `note_ja` | Review note. Written in Japanese; the English is a translation and is missing for most dismissed episodes |
| `owner_en`, `owner_ja` | The author's verdict, where there is one |
| `curation_en`, `curation_ja` | Why the class was set by hand, where it was |

Classes

| `class` | Meaning |
|---|---|
| `known` | Overlaps a documented eruption period (GVP eruption table or the database's own event list), from 30 days before its start to 90 days after its end. Matched by date, and not reviewed one by one unless `review_status` says `human-reviewed` |
| `likely` | Discoloured water, pumice or new land at the vent, judged likely volcanic |
| `possible` | Volcanic origin cannot be excluded, nothing decisive |
| `recurrent` | Pale water or turbidity that returns at the same place (eroding young island, shoal over the vent, hydrothermal bay). On record, not an alert |
| `airborne` | Faint band in the air beside an island; kind not decided |
| `undetermined` | Not decided. Most are of the lowest interest in the AI-assisted review and were not looked at again; a few were looked at by the author and left undecided (`review_status`) |
| `nonvolcanic` | Dismissed, with a cause |
| `unreviewed` | Not reviewed. This includes episodes whose only review was of an overlapping episode with no alert pass in common |

## passes/&lt;volcano_id&gt;.csv

Every high-resolution pass over the zones of one volcano, alert or not, in order of time.

| Column | Meaning |
|---|---|
| `zone_id` | Zone; `-LS` marks the Landsat grid of the zone |
| `time` | Sensing time, UTC |
| `sat` | `S2A`, `S2B`, `S2C`, `L8`, `L9` |
| `cls` | Visibility of the sea surface in the zone: `A` (70 % or more clear), `B` (30 % or more), `C` (less; nothing was measured) |
| `clear` | Clear fraction of the zone |
| `level` | `L0` not visible, `L1` visible and no candidate above the thresholds, `L2` candidate, `L3` strong candidate |
| `reasons` | Reasons of an alert, as in `phenomena` |
| `dw_km2` | Area of candidate discoloured water, before the thresholds. It can be large on a pass of level L1: at a volcano judged against its own past, and where glint or cloud raised the threshold |
| `colour`, `dist_km`, `bearing` | Colour class of the discoloured water; distance (km) and bearing (degrees from north) of its centroid from the zone centre |
| `fl_km2`, `nl_km2` | Area of floating matter and of new land |
| `th_px` | Number of hot pixels |
| `ap_km2` | Area of an airborne band |
| `episode_id` | Episode the pass belongs to, for alert passes |
| `img` | `1` when the quicklook of the pass is published |

The quicklook of a pass is at
`<image base>/ql/<zone_id>/<zone_id>_<YYYYMMDDTHHMM>_<sat>.jpg`, with the image base given in
`meta.json` (`https://gis.ikgm.net/submvolc`). It is a JPEG of 640 by 320 pixels: true colour on
the left, the short-wave infrared composite on the right, the zone drawn as a circle, about 47 m
per pixel for most zones.

## lowres/&lt;volcano_id&gt;.csv

One row per day with the sea visible in the low-resolution zone (30 km radius).

| Column | Meaning |
|---|---|
| `date` | Day (UTC) |
| `src` | `olci` (Sentinel-3 OLCI, survey of the archive) or `viirs` (the monitor's daily VIIRS images; used for days without an OLCI row) |
| `n_passes` | Passes of that day |
| `cls` | Best visibility class of the day, `A` or `B` |
| `level` | Level of the day, `L0` to `L3` |
| `dw_km2` | Area of water of a different colour, outside the zone's persistent mask |
| `bright_km2` | Area of bright patches. In OLCI this answers to cloud that kept its reflectance; do not read it as floating matter |
| `dw_two_pass_km2` | Area flagged at the same place by two passes of the day |

These are screening values. Most low-resolution alerts are blooms, glacial turbidity, reefs or
cloud; only the episodes listed in `episodes.csv` were reviewed. The record has gaps: no rows for
2018-02 and 2026-03, few for early 2018 and for 2026-05, 07 and 08, and from 2023-07 on only a
part of the OLCI passes.

## known_periods.csv

Eruption periods since 2013 for the volcanoes of the database, as used for the class `known`.

| Column | Meaning |
|---|---|
| `volcano_id` | See above |
| `source` | `GVP` (Volcanoes of the World, Global Volcanism Program, Smithsonian Institution, retrieved 2026-11-11) or `monitor` (the database's own list of event periods, taken wide on purpose) |
| `kind` | `Confirmed Eruption`, `Uncertain Eruption` or `Event period` |
| `start`, `end` | Dates as given; a part that is not known is left out (`2014`, `2014-01`) |
| `continuing` | `yes` when the catalogue marks the eruption as continuing (its flag, or `>` before the end year: still going on at the last date the catalogue gives for it, which is then `end`) |
| `area`, `note` | Vent or area named by the catalogue; note of the own list |

## jcg_observations.csv

Observations by aircraft and ship at the volcanoes of Japan since 2013, made by editing the Japan
Coast Guard's database of submarine volcanoes (海域火山データベース,
<https://www1.kaiho.mlit.go.jp/kaiikiDB/list-2.htm>). One row for an observation of one feature.
The source has one table for Kaikata Seamount, which is two volcanoes here: its rows are listed
under both. A row the source has twice is kept once. Tables of features farther than about 10 km
from every zone centre of a volcano are not used (the islands Hachijojima, Aogashima, Mikurajima
and Io-Torishima). The table of the rock Sofu-gan (孀婦岩) is not used either: Sofu-gan and the
Sofu Seamount caldera (孀婦海山カルデラ, 20 km to its west) are different volcanoes, and Sofu-gan is
not among the volcanoes of this database, so its records are not shown under the caldera.

| Column | Meaning |
|---|---|
| `volcano_id` | The volcano of this database that the feature belongs to or lies beside |
| `site_ja`, `site_en` | The feature the table of the source is about: an island, a reef, a seamount |
| `match` | `summit`: the feature is the volcano itself; `nearby`: a neighbouring feature |
| `zones` | The high-resolution zones the feature lies in, separated by spaces; empty when it lies outside all of them. An observation is compared with the episodes of these zones and with the low-resolution episodes of the volcano |
| `date`, `time` | As the source gives them (Japan time, UTC+9). Two days in one row are written `a/b`. Four rows of the source sum up the visits of a year; each became one row for every day it names, with the text and the observers of the yearly row and without a time |
| `observer` | As given: 海上保安庁 (Japan Coast Guard), 第三管区/第十管区海上保安本部 (its regional headquarters), 海上自衛隊 (Maritime Self-Defense Force), 気象庁 (Japan Meteorological Agency) |
| `category` | `anomaly` (something was seen: discoloured water, floating matter, steam and the like; the source does not always take it for volcanic), `none` (nothing unusual), `not_visible` (the sea surface could not be judged), `other`. Set for this database from the text |
| `phenomena` | For `anomaly`, joined by `+`: `dw` discoloured water, `fl` floating matter, `steam`, `plume`, `eruption`, `island` (new island), `bubbles`, `thermal` (thermal anomaly), `other` |
| `text_ja` | The text of the source |
| `summary_en` | English summary of the text, for `anomaly`. Written for this database, not by the Coast Guard |
| `url` | The page of the source |
| `retrieved` | Day the page was read |

`curation/jcg_sites.csv` says which feature of which page belongs to which volcano and zones.
`tools/parse_jcg.py` sets the category and the phenomena by keyword rules;
`curation/jcg_categories.csv` holds the texts whose category was set by hand, with the reason.

## records/

- `ring_waves.csv`: passes on which the sea surface round a summit shows concentric wave crests.
  They are read as an effect of the seafloor relief on the swell and do not change a verdict.
- `airborne_bands.csv`: passes with a faint grey band in the air beside an island (Zubair Group).
  It lists every pass on which the rule fired. Not every line was confirmed by eye, and the
  review of the episode a pass belongs to can say otherwise.

## figures.csv

Figures shown on a volcano's page: `volcano_id`, `file` (path under the image base),
`caption_en`, `caption_ja`.

## curation/human_review.csv

The author's reviews, entered in the local review form (`tools/build_review.py`): `episode_id`,
`verdict` (a class), `cause` (for `nonvolcanic`), `comment`, `reviewed_at` (local time with its
offset). The build gives these episodes the verdict as their class, the basis `owner` and the
status `human-reviewed`. A row whose episode is no longer in the tables is kept and reported by
`tools/check_db.py`.

`curation/review_withdrawn.csv` lists reviews the author withdrew without the form: `episode_id`,
`withdrawn_at`, `note`. A review that is not newer than its withdrawal does not count, wherever a
copy of it survives (the review file, the storage of a browser); the episode goes back to the class
it had without the review. A review entered after the withdrawal counts again.

## legacy/index.json, legacy/meta.json

`index.json` is what the map page of the first site read: the volcanoes with their episodes that are not dismissed,
as `[start, end, class index, tier index, phenomena, human-reviewed (1 or 0)]`. `meta.json` holds the build time, the commit
of the monitoring system the tables were built from, the image base and the counts.

## The areas

### aoi.geojson

The author's areas of interest (version and source checksum in the collection's properties), one
polygon each, WGS 84. Properties: `id` (the `area_id`), `fid` (feature number in the author's
file), `name`, `tier` (1 to 4; the live monitor watches tiers 1 and 2), `name_source`, `tier_note`
(the author's note of the area, in English), `top_elev_m` and `top_elev_src` (height of the top of
the edifice in metres, negative below sea level, and the grid it was read from), `origin` (version
of the areas the polygon was first drawn in), `lat`, `lon` (a point inside the polygon), `area_km2`.

### areas.csv

One row per area: every polygon, and every volcano of the archive that lies in no polygon.

| Column | Meaning |
|---|---|
| `area_id` | See above |
| `kind` | `aoi` (a polygon) or `legacy` (a volcano of the archive outside every polygon) |
| `name`, `name_ja` | Name of the polygon (empty for an unnamed one) and the Japanese name, from the archive's volcano of the same name or from `curation/area_names.csv` |
| `tier` | As in `aoi.geojson`; empty for `legacy` |
| `status` | `monitored` (a zone of the live monitor, checked on every scheduled run), `screened` (looked at once over a past year by the current system, Tier 3–4; see `zones.json`), `excluded` (left out of the live monitor, see `excluded_reason`), `not_monitored`, `archive` (a volcano of the archive outside every polygon) |
| `excluded_reason` | Why the live monitor leaves the area out (busy harbour, turbid coastal water) |
| `tier_note`, `name_source`, `top_elev_m`, `top_elev_src`, `origin`, `lat`, `lon`, `area_km2` | As in `aoi.geojson` |
| `legacy_volcanoes` | Volcanoes of the archive with a zone in the area, separated by spaces |
| `gvp_numbers`, `countries` | Of those volcanoes; for an area the archive does not cover, the country from `curation/area_names.csv` |
| `live_zones` | Zones of the live monitor shown in the area |
| `summary_en`, `summary_ja` | The archive's summary of the volcano, where the area holds the main zone of exactly one |
| `neighbour_volcanoes` | Volcanoes of the archive with a zone in the area that are another volcano (`curation/area_neighbours.csv`, with the reason): their records are shown in the area, their GVP number, summary and eruptions are not the area's |

### crosswalk.csv

Where each zone of the two records is shown: `source` (`legacy` or `live`), `zone_id`,
`volcano_id` (of the archive), `area_id`, `rule`, `distance_km`. For a zone of the archive the
rule is the first of: `override` (`curation/crosswalk_overrides.csv`), `inside` (the centre of the
circle lies in the polygon; the smallest one if several), `zone_name` (the zone's name names an
area within 30 km), `volcano_name` (a polygon named like the volcano within 15 km), `nearest` (the
nearest polygon within 5 km; not for the zones on earthquake swarms), `same_volcano` (the area of
the volcano's main zone), `legacy_area` (none of these: the volcano is an area of its own). The
low-resolution zone `W-<volcano_id>` goes with the main zone (`main_zone`), or by the volcano's
position when it has no high-resolution zone. A live zone goes to the area of the same id
(`same_id`), else to the polygon its centre lies in.

### index.json, meta.json

`index.json` is what the map page reads: the areas with their id, kind, names, tier, status,
position, country, GVP numbers, the volcanoes of the archive and the live zones in them, and the
archive's episodes as `[start, end, class index]`. The live part adds its own episodes when the page
loads, so it can change without a rebuild of the index. `meta.json` holds the build time, the image
base, the version of the areas, the counts by status and by crosswalk rule, and the span of the
archive.

### legacy_hidden.json

The archive's records that the live record repeats (the author, 2026-12-01): `episodes` lists the
archive episodes whose alert passes are all alerts of the live record too (the same satellite on the
same day in the same area; low-resolution episodes: a live low-resolution alert on each alert day);
`zones` lists per area the archive zones whose centre lies in it (crosswalk rule `inside`), whose
passes the pages leave out where the live record has the same satellite on the same day, except the
passes of an archive episode that is still shown. `index.json` leaves the
listed episodes out; the tables of `db/legacy/` keep everything. Made by `tools/build_site.py`.

## The live part

`db/live/` is written by the current monitoring system after each scheduled run: the tables below,
for the zones it watches (the areas of tiers 1 and 2 that are not left out). Its high-resolution
passes are Sentinel-2 and Landsat 8 and 9 scenes read on Google Earth Engine; its low-resolution
days are VIIRS images of NASA's GIBS and Sentinel-3 OLCI water-leaving reflectance, read for every
watched zone.

| File | Content |
|---|---|
| `zones.json` | The watched zones (`name`, `tier`, `baseline_class`, `sensors`, `lowres`, `lat`, `lon`, `check`, and the author's note on the zone in `note_en` and `note_ja` where there is one, shown on the area page) and the areas left out with the reason (`excluded`). `check` is `scheduled` for a zone of the scheduled monitor (Tier 1–2) and `screening` for a zone looked at once over a past year (Tier 3–4), which also has `period_start` and `period_end` (the first and last day), `images` (where the images were read: `earth-search` for Sentinel-2 through Element 84 Earth Search, `earth-engine` for Landsat through Google Earth Engine) and `review` (the model that reviewed the candidates) |
| `passes/<zone_id>.csv` | Every pass, with the columns of `legacy/passes/`. `img` is `1` once the quicklook is in the image store |
| `lowres/<zone_id>.csv` | Days of the low-resolution lane: `date`, `src` (`viirs`, `olci` or `viirs+olci`), `n_passes`, `cls`, `level`, `dw_km2`, `bright_km2` (bright patches, which answer to cloud), `dw_two_pass_km2` (discoloured water seen on two passes of the day), `cloud` (mean fraction of the zone covered by cloud in the passes of the day, from 2026-12-14; empty for days stored before that the backfill did not reach; a day with `cloud` of 0.7 or more is not an alert, and its `level` is at most L1), `img` (`1` once the card of an L2 or L3 day is in the image store, at `lowres/<zone_id>/<zone_id>_<YYYYMMDD>.jpg`: one row per pass of the day with true colour, the same stretched about the open sea with the anomaly outlined, and false colour) |
| `episodes.csv` | Episodes, with the columns of `legacy/episodes.csv`. `volcano_id` and `zone_id` are the live zone; the low-resolution episodes are `W-<zone>_<YYYYMMDD>` |
| `known_periods.csv` | The eruption periods of the monitor's own list (`source` `own`); `continuing` is `yes` for a period without an end |
| `runs.csv` | One row per run: `run`, `time`, `n_obs`, `n_alerts`, `n_gated`, `n_lowres_alerts` |
| `index.json`, `meta.json` | Per zone: passes, usable passes, first and last pass, low-resolution days and episodes as `[start, end, class index]`; and the counts of the whole part |

Episodes of the live part are grouped as in the archive (alert passes no more than 21 days apart).
The class comes from the author's verdict on the episode's passes where there is one (basis
`owner`); an episode that falls in a period of the monitor's own list and is not dismissed is
`known`; the rest is `unreviewed`. When the author dismissed some passes of an episode and later
alerts joined it, the episode goes back to `unreviewed` until those are looked at. The live
quicklooks are drawn like those of the archive, with the
area's polygon as the outline and a scale bar under each panel.

The live record begins on 2026-11-06, as far back as the first run searched (24 days for Landsat). It overlaps the end of
the archive (to 2026-11-28); the same scene can appear in both, under different zone ids, each
with its own review.

## Supplementary image reviews (2026-12-30)

The six CSV files directly under `db/validation/` are a dated snapshot. An observation may appear in more than
one study. Do not add the rows to the episode totals or use them as a list of confirmed events.
The review notes remain at episode level. The reference labels here are an interpretation for
scoring a particular pass, without changing the original record.

* `observations.csv` joins to the original pass by part, zone_id, time (UTC minute) and satellite.
  The 24 pilot tests (T), 228 archived tests (V), 50 rechecks (B) and 15 focused observations (W)
  cover 280 distinct pass_id values. The id identifies the test and parent links to a V case.
  For the V rows, scope is main (145), extended_only (30), or deferred (53). A blank reference
  is unscored. Negative means that the feature was not accepted as volcanic for this image, even
  if visibility was limited. A candidate may be tentative or recurrent. A label for a single
  detection can come from its episode verdict without a written comment.
* `dates.csv` relates dated mentions in 53 cases to 104 passes on 96 case dates. The field
  role distinguishes the original target, context images and absent images. Multiple satellites
  on a date are retained. A mention can be an exception, an uncertain observation or a comparison.
  It does not by itself assign a verdict to each satellite. The field test links to a B case.
* `readings.csv` contains categorical model outputs. For the adjusted recheck, replace the standard
  rows for five images with the adjusted rows and keep the other 45. The images selected for this
  check had over half their visible pixels at or above 242/255 in all three channels. Water is a
  visual assessment irrespective of cause. A blank means the question was not asked.
* `focused.csv` separates visual water and ring-wave assessments. Empty cells mean no assessment.
  The supplementary observations were selected after inspecting the original review.
* `scores.csv` gives counts. Divide matches by n, detected by candidates, and false_positive by
  controls. A volcanic answer must match a recorded phenomenon where specified. No position
  match was required. Unusable answers do not match either reference. For controls they are
  counted in unusable_negative, separately from false_positive. The samples were selected for
  review. Differences in prior context, drawing and model settings limit comparisons. The later
  Claude test used separate contexts which could include topic headings in a memory index.
  Three batches had probability fields added after the initial response. Probabilities are not
  used in these scores.
* `fid-649.csv` is a separate inventory of Landsat and Sentinel-2 imagery, including coverage
  before the monitoring system began. The products column lists Earth Engine product identifiers.
  The screen field preserves the image screening before adjudication, including 19 flagged images.
  The resolution field is populated only for the reference image and five individually resolved
  comparisons. No outcome is inferred for the many images obscured by cloud or other artefacts.

### 衛星画像の再判読（2026年12月30日）

検証表は既存の事例と分けて管理します。観測日時はUTCです。observations の id は試験、
pass_id は区域と通過の組、parent は元の照合IDです。dates は原記録の日付と、当該画像が
対象・比較用・未提示のどれだったかを示します。複数の衛星が同日に観測した場合も残しています。
readings はAIの回答、focused は変色と波紋の重点照合、scores は観測者の記録との一致度です。
判定の根拠が不足した行には正解を補っていません。追加試験のClaudeは組ごとに独立して
判読しましたが、過去の案件の見出しが入る環境でした。3組で後から補われた確率値は採点に
使っていません。fid-649 の screen は一次照合の結果です。resolution は基準画像と個別に
確認した5枚に限ります。空欄は陰性を意味しません。

### Four-area retrospective

The [30 December 2026 review](../retrospective.html) in `db/validation/four/` is a separate
snapshot of Hunga SE, Niuatahi, Moekeshiwan and Kyurokujima. Its entries can overlap other
studies. No episode is added, reclassified or marked reviewed by this study.

* `passes.csv` covers 10,407 distinct area, spacecraft and overpass combinations. Link
  `pass_id` only within this study. Times are UTC, at the available precision. Multiple
  tiles form one pass. The inventory combines daytime Landsat Collection 2 and Sentinel-2
  records with the monitor ledgers. `catalogue` codes are GEE (Earth Engine), PC (Planetary
  Computer), E84 (Earth Search) and ledger (34 records without an image). Product IDs,
  views and reasons use a vertical bar as separator. Missing data remain blank.
* `screen` distinguishes 3,026 existing decisions, 7,379 newly screened passes and two
  repeats (Hunga SE, 22 and 27 February 2019, a timing difference in the earlier record).
  `source` identifies the selected first-stage decision. Candidates in either earlier
  footprint were retained. New screens used the present polygon, local thresholds by area
  and sensor family excluding the pass itself, and no stored persistent bright-water mask.
  These screens cannot reconstruct every setting of the historical monitor.
* Visibility A/B passes the viewing threshold, C has too little visible sea and Q is excluded
  for quality. Fractions are on a 0–1 scale. `reason` uses the alert codes above. Areas,
  bearings and distances refer to automatic detection, which may differ from the feature
  under review. The 97 processed passes without valid pixels are included in the inventory.
* `candidates.csv` has one row per flagged pass. Of 149, 66 were already flagged and 68
  were added at L2/L3. Supplementary levels S2/S3 added eight Sentinel-2 top-of-atmosphere
  screens with a dark-water adjustment and seven Landsat MSS screens using green, red and
  near infrared. MSS has no blue or shortwave infrared band and its display is false colour.
  These levels are separate from the satellite product (`L2`, `MSS`, `S2SR`, `S2TOA`).
* Codex (GPT-6.3 Astra) read A (standard) and B (alternate contrast) in different orders
  without previous verdicts. C is an additional reading for 135 passes. Each records
  `match` (strength of a visible feature), `visibility` and `cause` (model interpretation).
  These readings of the same scene are correlated. D compares atmospheric correction and
  wide provides geographic context. The images are at
  `<image base>/fig/retrospective-20261230/<view>/<pass_id>.jpg`.
* `initial` is the synthesis before adjudication. Use `final` for counts. The codes refer
  to offshore patches (open), coastal features (bay), broad colour changes (front), bands
  near reefs (reef), unresolved cases (hold), no clear anomaly in view (negative) and
  unreadable scenes (blocked). They do not identify a volcanic source. Notes cover selected
  observations. Only the [Niuatahi decision](../retrospective.html#niuatahi_20250501_S2B_86)
  has an `observer_jst` date and feature coordinates in decimal degrees. The observer
  attributed patch A to sunlit haze, changing hold to negative.
* `annual.csv` includes years with no records. `processed` includes both new and repeated
  screens. `zero_valid` is a subset of those passes. Existing, standard and supplementary
  are disjoint candidate counts. Landsat and Sentinel-2 counts are for reviewed passes only.

#### 4区域の遡及調査

区域・衛星・通過ごとに1行、時刻はUTCです。passes は全通過、candidates は一次候補、
annual は年別集計です。この調査内では pass_id で照合できます。L2・L3は通常の一次検出、
S2・S3は補助検出です。A・Bは判読図、Cは追加精査、Dは大気補正の比較、wide は広域図です。
initial は裁定前、final は最終判定です。observer_jst は今回の観測者裁定日で、該当するのは
Niuatahiの1件です。空欄や判読困難は陰性に含めません。通常監視の事例とは別に集計します。

## Tier 3 and 4 survey, 1–29 December 2026

[`db/validation/2026-12/`](../db/validation/2026-12/) is a frozen supplement, published on
31 December 2026. It covers 626 areas after excluding eight areas studied separately.
The catalogue stops on 29 December UTC. Products added later are outside the snapshot.
These results do not change automated monitoring, live episodes or archive reviews.

* `passes.csv` records 5,303 passes. The join key `pass_id` combines area, UTC date,
  spacecraft and orbit (path for Landsat). One image can cover multiple areas.
  `products` lists Earth Engine product IDs separated by a vertical bar. `batch`
  numbers the three survey runs. `visibility` is the screening class, A or B for usable
  coverage, C for insufficient coverage and Q for quality exclusion. The corresponding
  percentages are stored as fractions. `exclusion` gives the quality filter.
  L0 and LQ denote insufficient visibility and quality exclusion, L1 a pass below threshold.
  L2 and L3 are candidate levels. Screening used fixed thresholds without historical
  background estimates. `reason` uses dw for water colour and fl for floating material.
  Areas in km² measure flagged pixels at `pixel_m` spacing, not confirmed phenomena.
* `areas.csv` includes areas with zero products and `days.csv` includes each of the 29 days.
  `visible` counts A/B passes. `observer` and `water_candidates` count separate outcomes.
* `candidates.csv` contains all 75 L2/L3 observations. A and B are separate Codex
  readings and C is an additional inspection for 53, including all 24 Landsat candidates.
  Each reading records `match` (none, possible, strong or unusable), visibility and
  suggested cause. Letters here identify readings, independently of screening visibility.
  `review` synthesises the evidence before any observer decision. The bilingual notes
  summarise the image evidence. `final` is owner for the two observations the observer recorded as discoloured water,
  water for possible discoloured water, coast for pale coastal water, shoal for shallows
  or surf, negative for no clear anomaly, and blocked for inadequate visibility.
  Only an explicit decision changes hold to owner. Decisions carry `observer_jst` and
  `observer_decision`. Water colour alone does not establish volcanic origin.
  On 2 January 2027 the observer attributed the green water of Ata Caldera on 1 and
  21 December to coastal shallows (`final=coast`). `review` keeps water, and
  `observer_note_en` and `observer_note_ja` give the reason.
* `images.csv` maps each pass and view to an image URL, byte count and SHA-256.
  A/B/C correspond to the readings. D compares surface and top-of-atmosphere reflectance.
  Other views include close-ups, detection masks and comparisons with other flagged dates.
  An image can have more than one link. Credit USGS for Landsat. Contains modified
  Copernicus Sentinel data (2026). Imagery via Google Earth Engine.
* `ata-north.csv` compares four manually selected 400 m squares on 1 and 21 December.
  A and B are outside the northern limit, C and D inside. Locations are centre coordinates
  in degrees. SR and TOA are surface and top-of-atmosphere reflectances. Values give
  medians of bands or pixel differences, with the 95th percentile of B8 also recorded.
  The filtered sample uses SR B8 below 0.02. The count of flagged 40 m cells out of
  100 applies to 1 December only. Cloud shadows may accentuate the observed colour difference.

### 2026年12月1～29日の調査

別途調査した8区域を除いたTier 3・4の626区域が対象です。観測日はUTC、裁定日は日本時間です。
区域、日付、衛星、軌道が同じ撮影を1通過と数えます。passes は全通過、areas は区域別、
days は日別の集計です。固定閾値を使い、候補面積は検出画素の面積です。
L0は視認不足、LQは品質除外、L1は候補なし、L2・L3は判読対象です。
candidates の A・B は通常図と別階調の判読、C は追加精査です。review は裁定前の総合所見、
final は裁定を反映した結果です。裁定はその観測だけに適用し、判読不能と陰性を分けました。
2027年1月2日の裁定で、阿多カルデラの12月1日と21日を沿岸の浅瀬（coast）に改めました。
理由は observer_note_ja にあります。
images は画像と観測の対応表、ata-north は阿多カルデラ北側の測定値です。
30・31日と目録作成後の追加製品は含みません。通常監視の事例集計とは独立した記録です。

### November 2026 · `db/validation/2026-11/`

The [November survey](../survey-2026-11.html) uses the same 626 areas as December.
`passes.csv` counts one pass per area, UTC day, satellite and orbit. The catalogue
includes 6,134 passes. Screening came from the monitoring ledger for 5,539
(`screening=ledger`) and fixed thresholds for 595 additional Landsat passes
(`fixed`). Do not interpret a difference in monthly flag rates as a change in activity.
The 1,006 ledger-only L0/LQ rows are outside this catalogue. Empty cells mean no
value was supplied. `pixel_m` gives the basic review grid on candidates and the
screening grid on other fixed-threshold passes. `areas.csv` and `days.csv` summarize
coverage. `observer` counts adjudicated passes, including the haze exclusion.

`candidates.csv` covers all 43 L2/L3 flags. `reading_set` distinguishes 30 prior
reviews (reuse), five previously flagged passes (existing) and eight additional
flags (new). `review`, `note_en` and `note_ja` preserve the interpretation before
the observer decision. The observer dates are JST. `final=owner` denotes pumice and
discoloured water from the Pelorus Reef eruption. `final=haze` excludes sunlit haze.
The three records in one `eruption_group` represent two `observation_group` values.
Ata and fid-405 share a Sentinel-2B product on 22 November. The 20 November
Landsat scene shows discoloured water inside fid-442 and pumice beyond its boundary.
The locations of the observations do not establish new eruption sites.

`images.csv` associates 207 views with 200 JPEG files. `compare_ids` can include
other dates outside November. `fid-442.csv` contains median top-of-atmosphere
reflectances for the flagged and other selected water pixels inside the area, a
hand-selected 21-pixel segment of the raft and parallel samples 240 m north and south.
Coordinates for the three line samples are their midpoints in decimal degrees.

### 2026年11月の調査

12月と同じ626区域を対象とし、UTCの日付・区域・衛星・軌道で通過を数えました。
既存台帳に対応する5,539通過に、固定閾値で判定した595通過を加えています。
台帳だけにある1,006通過は集計外です。判定方法が異なるため月別の検出率は単純に比較できません。
判読と観測者の裁定は別に記録しました。裁定4件のうち3件はペロラス礁の同じ噴火を
20日と22日に捉えたものです。20日の変色水はfid-442内、軽石ラフトは区域外に写ります。
22日のトンガのAtaとfid-405は同じ画像です。11日のfid-192はもやとして除外しました。
`images.csv` は画像の対応表、`fid-442.csv` は20日の海域と軽石ラフト付近の反射率の中央値です。

### October 2026 · `db/validation/2026-10/`

The [October survey](../survey-2026-10.html) covers the same 626 areas.
A pass is one area, UTC day, satellite and orbit. Of 6,581 daytime passes,
6,578 matched the ledger (within 77 seconds). Fixed thresholds flagged none
of the three remaining Landsat passes. The 1,204 ledger-only passes
(1,185 L0, 18 LQ and one L1) are outside the survey. Neither these totals nor
the decisions change the automated monitor. The screening methods differ.
`areas.csv` includes areas without products. `days.csv` covers all 31 dates.
`visible` counts A/B passes. `pixel_m` has the same meaning as in November.

`candidates.csv` covers all 57 L2/L3 passes. `reading_set` separates 36 previous
readings (reuse) and 21 additional readings (existing). `review` and both notes
preserve the pre-decision interpretation. Dates of decisions are in JST.
On 16 October at Moutohora Island the observer identified mainland river runoff
in the wider view (`final=runoff`, volcanic origin excluded). On
2 January 2027 the observer attributed the patch in the Senkaku Islands on 30 October
to shallows at the charted rock Tobise (`final=shoal`). This replaced the decision of
30 December 2026, discoloured water of uncertain origin. `observer_note_en` and
`observer_note_ja` record the change. `runoff` and `water_unknown` count the first
case and observations of uncertain origin, now none. A blocked
view is inconclusive. All 36 Landsat candidates had an additional review,
including 27 initially negative. `images.csv` links 262 views to 251 JPEGs.
Some comparison images include other dates. `ql` is the original screening view.

`diagnostics.csv` keeps recorded and repeat estimates separate for the 21
additional readings. Area is in km², heat flags in pixels. `samples.csv` gives
median reflectance at the top of the atmosphere (TOA) or surface (SR).
At Moutohora the 340 m squares are offshore (A) and east of the island (B).
At Garove the east and west groups use the same mask of shortwave infrared
flags on 6 October, also sampled on 4 October. These values are not temperatures.

### 2026年10月の調査

626区域の延べ6,581通過のうち、台帳と一致した6,578通過から一次候補57件を判読しました。
残る3通過の固定閾値による検出では候補がありませんでした。台帳のみにある1,204通過は集計外です。
10月16日のMoutohora島は広域画像から本土の河川流出による濁りと裁定し、火山性から除外しました。
30日の尖閣諸島は、2027年1月2日の裁定で岩礁の飛瀬の浅瀬（shoal）に改めました。
それまでの裁定は変色水、火山性不明でした。判読時の所見と裁定を分けて記録しました。
`diagnostics.csv` は台帳値と再計算値の対照表です。`samples.csv` はMoutohora島の海域と
Garove島の陸域の反射率の中央値です。Garove島は6日の短波赤外候補と同じ場所で4日の値も示しました。

## September 2026 image review

[September survey](../survey-2026-09.html) and [data](../db/validation/2026-09/).
This supplement was frozen on 31 December 2026. It uses the same 626 areas as October.
The live ledger and episode classes remain independent.

- `passes.csv` contains 6,194 area passes, including 6,190 one-to-one ledger matches by area,
  UTC day, satellite and time within 15 minutes. Four Landsat passes at Nishi-Torishima Knolls
  were screened with fixed thresholds. None reached L2. The 965 ledger-only rows below L2
  do not enter the totals. Products may be shared between areas.
- `areas.csv` and `days.csv` count the passes, visibility A/B, levels, reviews, observer
  decisions (zero), possible floating material and unreadable candidates. 82 areas lacked
  a matching product and 23 had no A/B view among the matching products.
- `candidates.csv` covers only the 51 L2 and 16 L3 passes. Codex retained the original A/B/C
  readings for 32 earlier candidates and reviewed 35 additional ones. All 41 Landsat candidates
  were checked again, including 30 initially negative in A. The four second opinions are labelled.
  The outcome codes are negative, shoal, coast, mats and blocked. The last means unreadable.
  For fid-676 the earlier review was negative. The final code mats records possible floating
  material. The observer's note retains the original comparison with a pumice raft and adds the
  2 January 2027 assessment favouring floating Sargassum. The original readings are unchanged.
- `images.csv` links 342 views to 322 JPEG files with SHA-256 digests. Comparisons can include
  other months' flagged passes. `diagnostics.csv` retains both original and repeated measurements
  for the 35 added readings. Repeated flags are illustrative and can differ from the ledger.
- `samples.csv` contains the centroids, counts and median top-of-atmosphere reflectance
  for two groups of pixels in the fid-676 image before quality filtering. The diagnostic
  difference NIR minus SWIR1 exceeds 0.09. `sensitivity.csv` counts pixels in a 118 by 40 pixel
  strip at four cutoffs after requiring a zero bitwise intersection of QA_PIXEL with 62.
  These are post-review diagnostics and do not estimate the area or composition of a raft.
  The survey links regional eruption records and August and September Sargassum reports.
  No local source or drift trajectory has been established.

## August 2026 image review

[August survey](../survey-2026-08.html) and [data](../db/validation/2026-08/).
This supplement covers 1–31 August UTC. The survey and annotations were compiled by
2 January 2027. The live ledger and episode classes remain independent.

- `passes.csv` lists 6,366 passes across 544 of 626 areas. Each pass represents one area,
  UTC date, satellite and orbit. Scenes can overlap areas. There are 6,362 unique matches
  to the ledger. Fixed thresholds on the four additional Landsat passes gave two L0 and
  two L1. The 904 ledger-only rows below L2 are outside this inventory.
- `areas.csv` and `days.csv` count passes. 506 areas had at least one A/B view,
  38 had only poor or excluded views and 82 lacked a matching product.
- `candidates.csv` contains the 52 L2 and 14 L3 passes across 40 areas. Codex reviewed
  all 66 and rechecked all 28 Landsat passes, including the 12 initially negative in view A.
  A/B/C record the successive readings. The cause fields are in Japanese. The review
  column precedes comparison across dates. The final codes are coast, shoal, negative,
  blocked (unreadable) and mats (possible floating material).
  The toa_products column identifies the top-of-atmosphere inputs.
- For fid-676 on 5 August and 6 September, the observer considers floating Sargassum more
  likely than volcanic material. Both records retain the resemblance to a pumice raft
  in observer_note_ja and observer_note_en. The dated assessment is a preferred explanation.
  Composition, source and continuity remain unconfirmed. The two readings retain mats and
  volcanic_origin remains unknown. No formal observer decision was added for them.
- `images.csv` links 280 views to 271 JPEG and three PNG files with SHA-256 digests.
  Reference views show other months. Six observations share a figure of reconstructed
  floating material flags. These masks can differ from the screening results.
- For fid-676, `samples.csv` lists the pixels inside the area with top-of-atmosphere
  NIR minus SWIR1 above 0.09 on both dates, with one row per pixel per pass. The suffixes
  b, g, r, n, s and t indicate blue, green, red, NIR, SWIR1 and SWIR2. The prefixes toa and
  sr identify top-of-atmosphere and surface reflectance. The quality test is
  `(QA_PIXEL & 62) == 0`. Six of six pixels in August and ten of eleven in September pass.
  `sensitivity.csv` reports counts at four cutoffs across the entire area after this test.
  The September supplement used a narrower strip. These counts do not measure raft area.
- `peaks.csv` gives two local maxima of top-of-atmosphere green minus SWIR1 in the
  Senkaku Islands on 3 August and 30 October, about one 30 m grid cell apart.
  Comparison dates outside August do not enter the August pass counts.
  On 2 January 2027 the observer attributed the patch of 3 August to shallows at the charted
  rock Tobise, the only observer decision of this survey. observer_note_en gives the reason.

## July 2026 image review

[July survey](../survey-2026-07.html) and [data](../db/validation/2026-07/).
This supplement covers 1–31 July UTC. The survey and annotations were compiled by
2 January 2027. The live ledger and episode classes remain independent.

- `passes.csv` lists 6,108 passes across 538 of 626 areas. Each pass represents one area,
  UTC date, satellite and orbit. Scenes can overlap areas. There are 6,103 unique matches
  to the ledger. Fixed thresholds on the other 5 passes gave one L0 and four L1.
  The 814 ledger-only rows below L2 are outside this inventory.
- `areas.csv` and `days.csv` count passes. 507 areas had at least one A/B view,
  31 had only poor or excluded views and 88 lacked a matching product.
- `candidates.csv` contains the 43 L2 and 17 L3 passes across 42 areas. Claude reviewed
  all 60. The 32 Landsat passes include 14 that were negative in view A. A/B/C record the
  successive readings of separate readers, whose cause fields are in Japanese. The review
  column is their result before the comparison across dates. The final code follows that
  comparison: coast, shoal, negative or blocked (unreadable). The toa_products column
  identifies the top-of-atmosphere inputs. pixel_m is the pixel size of the review images.
- `images.csv` links 248 views to 242 JPEG and 3 PNG files with SHA-256 digests.
  Comparison figures include dates outside July, which do not enter the July pass counts.
- `peaks.csv` gives the local maximum of top-of-atmosphere green minus SWIR1 near Tobise in the
  Senkaku Islands on 15 and 20 July, 3 August and 30 October. The four positions lie within
  30 m of each other. Tobise is a rock 2 m high on the map of the Geospatial Information
  Authority of Japan. The observer then attributed the August and October patches to shallows as well.
- The Ata Caldera figure draws the 20 m and 50 m contours of a depth model made from soundings
  of 1896 ([doi:10.5281/zenodo.25373218](https://doi.org/10.5281/zenodo.25373218)).

## June 2026 image review

[June survey](../survey-2026-06.html) and [data](../db/validation/2026-06/).
This supplement covers 1–30 June UTC. The survey and annotations were compiled by
2 January 2027. The live ledger and episode classes remain independent.

- `passes.csv` lists 6,038 passes across 529 of 626 areas. Each pass represents one area,
  UTC date, satellite and orbit. Scenes can overlap areas. There are 6,023 unique matches
  to the ledger. Fixed thresholds on the other 15 passes gave four L0 and eleven LQ.
  The 629 ledger-only rows, all L0 or LQ, are outside this inventory.
- `exclusion` is `product` for eleven passes of the Sentinel-2B scenes T54SUA and T54SUB of
  12 June, 01:28 UTC. Their metadata give 73% and 86% degraded data, and most bands are empty.
  Before this exclusion the thresholds gave one L2, six L1 and four LQ. The L2 was an artefact.
- `areas.csv` and `days.csv` count passes. 484 areas had at least one A/B view,
  45 had only poor or excluded views and 97 lacked a matching product.
- `candidates.csv` contains the 28 L2 and 12 L3 passes across 33 areas. Claude reviewed
  all 40. The 21 Landsat passes include 10 that were negative in view A. A/B/C record the
  successive readings of separate readers, whose cause fields are in Japanese. The review
  column is their result before the comparison across dates. The final code follows that
  comparison: coast, shoal, negative or blocked (unreadable). `owner` marks the two passes that
  the observer decided. In the review column, mats means possible floating material.
  The reason `sc` marks the water colour of the whole area. The toa_products column
  identifies the top-of-atmosphere inputs. pixel_m is the pixel size of the review images.
- `images.csv` links 169 views to 164 JPEG and 3 PNG files with SHA-256 digests.
  Comparison figures include dates outside June, which do not enter the June pass counts.
- The passes of fid-568 on 4 and 9 June show pale rafts, 84 km from the erupting Titan Ridge. On 4
  June the largest patch exceeds the surrounding sea by 0.06 to 0.08 in top-of-atmosphere
  reflectance from green to 865 nm, by 0.04 at 1.6 µm and by 0.02 at 2.2 µm. This is flat where
  floating algae would rise, and fits pumice. Between the Landsat 8 and Sentinel-2B passes, 20
  minutes apart, the rafts moved about 360 m to the northwest.
  On 2 January 2027 (JST) the observer identified the rafts of both dates as pumice from that
  eruption: `observer_decision=pumice`, `volcanic_origin=known_eruption`. `source_area` and
  `eruption_group` name the eruption, which began on 8 May 2026. `review` and both notes keep
  the interpretation before the decision. `areas.csv` and `days.csv` count the two passes under
  `observer` and `pumice`.

## May 2026 image review

[May survey](../survey-2026-05.html) and [data](../db/validation/2026-05/).
This supplement covers 1–31 May UTC. The survey and annotations were compiled by
2 January 2027. The live ledger and episode classes remain independent.

- `passes.csv` lists 6,282 passes across 544 of 626 areas. Each pass represents one area,
  UTC date, satellite and orbit. Scenes can overlap areas. There are 6,278 unique matches
  to the ledger. Fixed thresholds on the other 4 passes gave three L0 and one L1.
  The 649 ledger-only rows, all L0 or LQ, are outside this inventory.
- `areas.csv` and `days.csv` count passes. 528 areas had at least one A/B view,
  16 had only poor or excluded views and 82 lacked a matching product.
- `candidates.csv` contains the 49 L2 and 22 L3 passes across 53 areas. Claude reviewed
  all 71. The 33 Landsat passes include 17 that were negative in view A. A/B/C record the
  successive readings of separate readers, whose cause fields are in Japanese. The review
  column is their result before the comparison across dates. The final code follows that
  comparison: coast, shoal, negative or blocked (unreadable). `owner` marks the pass that the
  observer decided.
  The toa_products column identifies the top-of-atmosphere inputs. pixel_m is the pixel size of the review images.
- `images.csv` links 293 views to 290 JPEG and 3 PNG files with SHA-256 digests.
  Comparison figures include dates outside May, which do not enter the May pass counts.
- The pass of fid-568 on 25 May shows a pale raft, 84 km west of the erupting Titan Ridge.
  Its median top-of-atmosphere reflectance exceeds the surrounding sea by 0.07 to 0.09 from green
  to 865 nm, by 0.05 at 1.6 µm and by 0.02 at 2.2 µm. This is nearly flat where floating algae
  would rise, and fits pumice. Rafts cover 1.2 km² inside the area at 10 m and about 100 km² in
  the 130 by 90 km around it at 100 m, where 35% is cloud. The mask takes pixels with a red
  reflectance of 0.075 to 0.19 that is close to green, near infrared at 55 to 85% of red and
  1.6 µm below 58% of red. On 2 January 2027 (JST) the observer identified the rafts as pumice
  from that eruption: `observer_decision=pumice`, `volcanic_origin=known_eruption`. `source_area`
  and `eruption_group` are those of the June survey. `review` and both notes keep the
  interpretation before the decision. `areas.csv` and `days.csv` count the pass under `observer`
  and `pumice`.

## April 2026 image review

[April survey](../survey-2026-04.html) and [data](../db/validation/2026-04/).
This supplement covers 1–30 April UTC. The survey and annotations were compiled by
2 January 2027. The live ledger and episode classes remain independent.

- `passes.csv` lists 5,782 passes across 543 of 626 areas. Each pass represents one area,
  UTC date, satellite and orbit. Scenes can overlap areas. There are 5,779 unique matches
  to the ledger. Fixed thresholds on the other 3 passes gave three L0.
  The 631 ledger-only rows, all L0 or LQ, are outside this inventory.
- `areas.csv` and `days.csv` count passes. 532 areas had at least one A/B view,
  11 had only poor or excluded views and 83 lacked a matching product.
- `candidates.csv` contains the 35 L2 and 17 L3 passes across 41 areas. Claude reviewed
  all 52. The 28 Landsat passes include 17 that were negative in view A. A/B/C record the
  successive readings of separate readers, whose cause fields are in Japanese. The review
  column is their result before the comparison across dates. The final code follows that
  comparison: coast, shoal, negative or blocked (unreadable).
  In the review column, water means discoloured water of unknown origin. The reason `sc` marks
  the water colour of the whole area, and `+` joins two reasons.
  The toa_products column identifies the top-of-atmosphere inputs. pixel_m is the pixel size of the review images.
- `images.csv` links 222 views to 217 JPEG and 3 PNG files with SHA-256 digests.
  Comparison figures include passes that are not candidates. One figure serves the three candidates of
  the Bay of Plenty. `compare_ids` lists the passes in each.
- The four passes read as `coast` after Cyclone Vaianu (12 April, local time) are Rungapapa Knoll on
  14 April, Moutohora Island on 16 and 19 April and Little Barrier Island on 12 April. Wider frames
  show the same water from the mainland coast to the areas, and its decline by 22 to 29 April.
  A weak plume from a vent inside it could not be separated.

## January to March 2026 image reviews

These supplements cover 1 January to 31 March UTC, one folder for each month. The surveys and
annotations were compiled by 2 January 2027. The live ledger and episode classes remain independent.
The columns are those of the April survey above.

| Month | Passes | Areas with a pass | Ledger matches | Fixed thresholds | Ledger-only rows, not counted | Areas with an A/B view | Only poor views | No product |
|---|---|---|---|---|---|---|---|---|
| [January](../survey-2026-01.html) ([data](../db/validation/2026-01/)) | 6,295 | 543 | 6,291 | 4: 2 L0 and 2 L1 | 690 | 535 | 8 | 83 |
| [February](../survey-2026-02.html) ([data](../db/validation/2026-02/)) | 5,386 | 544 | 5,382 | 4: 3 L0 and 1 L1 | 593 | 517 | 27 | 82 |
| [March](../survey-2026-03.html) ([data](../db/validation/2026-03/)) | 5,849 | 544 | 5,845 | 4: 2 L0, 1 L2 and 1 L3 | 648 | 530 | 14 | 82 |

| Month | Candidates | L2 | L3 | Areas | Landsat | negative | coast | shoal | mats | blocked | Views | Files |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January | 39 | 25 | 14 | 30 | 23, 10 negative in view A | 17 | 11 | 8 | 0 | 3 | 175 | 165 JPEG, 1 PNG |
| February | 36 | 27 | 9 | 28 | 21, 8 negative in view A | 14 | 6 | 8 | 2 | 6 | 157 | 151 JPEG, 2 PNG |
| March | 48 | 35 | 13 | 42 | 31, 20 negative in view A | 33 | 8 | 4 | 0 | 3 | 203 | 199 JPEG, 1 PNG |

- In `passes.csv` each pass represents one area, UTC date, satellite and orbit. Scenes can overlap
  areas. The ledger-only rows are all L0 or LQ.
- `candidates.csv` contains every L2 and L3 pass. Claude reviewed all of them. A/B/C record the
  successive readings of separate readers, whose cause fields are in Japanese. The review column is
  their result before the comparison across dates, and the final code follows that comparison.
  `mats` marks floating plankton or algae, `water` in the review column discoloured water of unknown
  origin. `volcanic_origin` is "unknown" for both by convention.
- Comparison figures include passes that are not candidates. `compare_ids` lists the passes in each.
  The figure of the northern Tonga arc serves candidates of January and February and is a mean of the
  passes listed for it, one of them of 4 December 2025.
- The depth of the top of Tonga Arc 16.96S (28 m) is the value of the list of areas. The depths of
  fid-433 and fid-456 are not measured: only their brightness was compared with that bank in the same images.
