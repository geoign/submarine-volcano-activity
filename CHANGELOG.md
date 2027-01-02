# Changelog

Changes of the data and of the way it is built. Routine additions of new passes are not listed
one by one; `db/meta.json` says when the tables were built and up to which pass.

## 2026-11-14

First publication.

- 204 volcanoes, 397 monitoring zones.
- High-resolution passes from 2013-04-01 to 2026-11-12 (Sentinel-2, Landsat 8 and 9): the second
  hindcast of the archives up to 2025-11-11, the monitoring system's own store after that.
- Low-resolution daily record from 2017-11 (Sentinel-3 OLCI survey).
- Episodes with their public class, the review notes in Japanese, and English translations of
  the notes of all episodes that were not dismissed.
- Quicklooks of every pass with the sea visible at `https://gis.ikgm.net/submvolc/ql/`.

## 2026-11-14, second update

- Every episode has a review status (`review_status`, `reviewed_at`): 30 are `human-reviewed`
  (cases the author had judged before), 3,665 `ai-reviewed`, 255 `automatic`. The author's reviews
  are entered in a local form and kept in `curation/human_review.csv`.
- Observations by aircraft and ship from the Japan Coast Guard's database of submarine volcanoes
  for 14 volcanoes of Japan: `db/jcg_observations.csv`, 714 rows from 2013-01-22 to 2026-09-17,
  215 of them with something seen. For the 244 episodes at these volcanoes, `prior_reports` says
  what that database has within 14 days. The classes are unchanged: 22 episodes that the review
  had dismissed, left undetermined or counted as a usual feature have a record of something seen
  in their zone at the time, and wait for the author's review.

## 2026-11-14, third update

- The author's first reviews in the form: 218 episodes, so that 243 are `human-reviewed`
  (3,517 `ai-reviewed`, 190 `automatic`). 140 of them changed class: 49 episodes without a review
  and 49 that the review had kept as possible or undetermined were judged not volcanic, 33 were
  raised to likely volcanic (most of them the recurring discoloured water of Fukutoku-Oka-no-Ba
  and Lateiki), three passes matched by date to a documented eruption (two at Gorshkov Caldera,
  one at Myojinsho) were judged not volcanic, and six moved to possible, undetermined or
  recurrent. Classes now: 88 known, 77 likely, 77 possible, 234 recurrent, 22 airborne,
  161 undetermined, 3,232 not volcanic, 59 unreviewed.
- A review can be withdrawn (`curation/review_withdrawn.csv`). The author withdrew the review of
  the episode of 2017-04-08 at Napo Taroare the same day, until it is settled whether the pale
  patch there is discoloured water or the shoal at the zone centre; the episode awaits review.
- Of the 22 episodes that disagreed with the Coast Guard's records, the author reviewed 19:
  four were raised to likely volcanic and one to possibly volcanic, one stays undetermined, and
  13 were confirmed as not volcanic. Three at Funka Asane are left.
- The summaries of 24 volcanoes say what the author judged; Napo Taroare and Doyo Seamount have a summary.
  English text for the author's comments.
- Sofu-gan and the Sofu Seamount caldera are different volcanoes: the Coast Guard's table of
  Sofu-gan stays out of the database, and the data dictionary says so.
- The author's review form can leave out volcanoes where activity is seen almost all the time,
  takes the cause of a dismissal by key, shows all passes of an episode side by side and
  remembers the file it saves to.

## 2026-11-17

- Passes up to 2026-11-16 (the monitoring cycle of 2026-11-17).
- 11 zones on earthquake clusters (`kind` "zone on an earthquake cluster (centroid of the
  epicentres)"), so 408 zones. They hold 25 episodes: six matched to a known eruption or event
  period (Kavachi, Titan Ridge), one of this cycle judged not volcanic (Kolumbo), 18 without a
  review.
- The second hindcast was built again after a review of the monitoring system's code: 24,987 of its
  passes had been judged against the current land mask and reference image although a baseline of
  their own period existed; the 1,980 of them whose images are still stored were judged again, and
  the store was levelled with the current zone table (the six volcanoes treated as having a usual
  feature since 2026-11-14 among them). Hindcast episodes: 3,435 (3,488); 76 episodes are gone and
  23 new ones are parts of earlier episodes whose alert passes changed (St. Andrew Strait, Tagoro,
  Moekeshiwan, Zubair group, Raoul Island, Kuril 45.43N, Panarea), all without a review.
- A review counts only for the alert days it was given on: a verdict carried from the first hindcast
  for the days of the first hindcast's episode, a verdict of the second hindcast for the days of the
  episode as it was then (`curation/hindcast2_triaged_days.csv`, the list of 2026-11-14). 81 reviews
  are set aside, about as many as before by the same rule for carried verdicts; the only episode
  that loses its review is that of Tagoro of 2024-10-04, now a single pass. Episodes with alert days
  their review did not see are `ai_review_partial`.
- The Smithsonian catalogue is read with its end dates as given: an eruption without an end date is
  no longer taken as going on, and one marked `>` before its end year was still going on at the last
  date the catalogue gives (Kavachi from 2020, '>' 2024-04-24, now shown as "..continuing"). So one
  episode of Kavachi of 2024-08-31 that the review had kept as possibly volcanic is known, the
  episodes of Kavachi from 2024-08 to 2026-10 refer to that eruption (the author's verdicts on them
  stand), the summary of Kavachi says so, and the episode of the Zubair group of 2014-01-27 refers
  to the eruption that built Jadid Island (the three of 2013 did already). The episode of Kaitoku
  Seamount of 2023-03-31 refers to the monitoring system's own event period (2022-08-15 to
  2023-03-31) instead of the Smithsonian eruption.
- Judged against its own period's baseline, the "new land" detection of Fukutoku-Oka-no-Ba of
  2024-04-30, which the first hindcast had found false, is no longer an alert, and its override is
  gone with its episode. Likewise the first pass of the author's reviewed episode of Tagoro of
  2016-05-07 is no longer an alert; the review stays in `curation/human_review.csv`, and the
  remaining pass (episode of 2016-05-23) awaits the author's review. The author's reviewed episode
  of the Zubair group of 2024-03-15 (airborne) took in the next episode (2024-05-09 to 06-07,
  recurrent by the rule for places with a usual feature) and now holds 8 alert passes instead of 2;
  the verdict stays and is to be checked by the author.
- The low-resolution daily record was judged again: 2,515 Sentinel-3A passes of 2023-04-26 to 05-10
  had been stored as "no data" (bad catalogue footprints); the slice of 2023-04-26 to 07-25 was
  fetched again (1,212 passes read, 401 days added), and every day was levelled again (4,383 days
  changed, 1,253 in level: 739 from L2 to L1, 233 from L1 to L2, 230 from L3 to L2, 51 others). Two
  days of Kuiwai (2026-10-26, 10-27) are out since its passes, whose window crosses the
  antimeridian, were fetched again as one overpass each. The low-resolution episodes are still those
  reviewed on 2026-11-14.
- Classes now: 95 known, 77 likely, 76 possible, 214 recurrent, 22 airborne, 161 undetermined, 3,180
  not volcanic, 100 unreviewed; 242 `human-reviewed`, 3,445 `ai-reviewed`, 238 `automatic`.

## 2026-12-10

- The live low-resolution day tables (`db/live/lowres/`) have a column `img`. The card of every L2
  or L3 day, one row per pass of the day as the AI review sees it, is in the image store at
  `lowres/<zone_id>/<zone_id>_<YYYYMMDD>.jpg`, and the area pages show these days among the pass
  images.
- A cause `neighbour_volcano` (activity of a neighbouring volcano): a low-resolution verdict
  concerns the volcano of the zone, and a plume or discoloured water from another volcano is not
  volcanic for it (the author's decision of 2026-12-09).
- Titan Ridge's low-resolution days are judged on its polygon instead of the 30 km circle, which took
  in the reefs 20 to 30 km to its south (the author, 2026-12-10). Its alert days from 2026-08-11 fell
  from 63 to 9, all in 2026-08-11 to 08-26; the days after that were the reefs.

## 2026-12-14

- Ioto and Denham Caldera, where discoloured water is usual, are recurrent discolouration in the
  live part too (the author, 2026-12-14): an episode the AI review calls volcanic or cannot judge is
  `recurrent` (basis `rule`), and `likely` only when the review calls it volcanic and one of its
  alerts reached L3. The author's verdicts stay. The rule is the monitor's (its list `[recurrent]`);
  the live tables carry it from the monitor's next publication on.
- The map's list, ordered by latest episode, shows for each area the most significant class of the
  episodes in the week before its latest episode ended, instead of the most significant class of
  the whole period.

## 2026-12-14, second update

- Nishinoshima, Kavachi and Krakatau join Ioto and Denham Caldera as volcanoes of usual discoloured
  water (the author, 2026-12-14), with the same rule.
- Low-resolution days mostly under cloud are no longer alerts (the author, 2026-12-14): a day whose
  passes have on average 70 % or more of the zone under cloud has `level` L1 at most, its card is
  not shown, and it does not count in episodes. The day tables have a new column `cloud`. The value
  is the monitor's (`[levels] max_cloud_frac`) and may change.
- A low-resolution day on which the AI review keeps only a faint plume possible is `undetermined`,
  not `airborne` (the author, 2026-12-14): at 250 to 300 m a thin plume cannot be told from thin
  cloud. This changes Ahyi's episode of 2026-08-14 and others; the author's verdicts and the
  high-resolution passes keep `airborne`.

## 2026-12-14, third update

- Tofua, Home Reef, Fonualei and Whakaari (White Island) join the volcanoes of usual discoloured
  water (the author, 2026-12-14), with the same rule.
- Their alert thresholds are raised (the author, 2026-12-14): the area of discoloured water must be
  twice the threshold the zone's own record gives, and hot pixels count as a sign only above twice
  their usual number there. Their passes from 2013 on were judged again with these thresholds, from
  the measurements stored at the time; passes below them are no longer alerts. Their episodes go
  from 159 to 93, and those classed likely volcanic from 95 to 9 (one of them the author's); the
  episode of Home Reef's known eruption of 2022 stays known. The author's verdicts are kept with their passes;
  two of those episodes start later and have a new id (tofua_20261112, whakaari-white-island_20261120).

## 2026-12-14, fourth update

- A low-resolution episode is `undetermined` only when none of its days is decided (the author,
  2026-12-14): a day that decides nothing, a faint plume or a picture the author found unusable, no
  longer outweighs the days dismissed. Eight low-resolution episodes become `nonvolcanic` (cloud):
  Ahyi and Fukutoku-Oka-no-Ba from 2026-08, Anatahan, Chirinkotan, Denham Caldera, Nishinoshima of
  2026-12-03, Ritter Island and Whakaari. The high-resolution episodes are unchanged.

## 2026-12-14, fifth update

- Kavachi's low-resolution zone is a circle of 15 km instead of 30 km (the author, 2026-12-14): the
  30 km circle took in a reef or shoal 22 km to the north-west and the coasts of the islands to the
  north, which were flagged as discoloured water; Kavachi's own discoloured water reached 13 km at
  most. Its days from 2026-08-11 were judged again and its cards drawn again with the smaller circle.
  Nine alert days are no longer alerts (reef, coast, cloud); three became alerts (2026-08-29 and
  09-20, cloud; 2026-11-04, discoloured water at the vent). The five alert days the author had judged
  stay alerts. Kavachi's one low-resolution episode now runs from 2026-08-29 to 12-03
  (W-kavachi_20260829, was W-kavachi_20260825) and stays "likely".
- The area page gives the radius of a low-resolution zone judged on a smaller circle, and its cards
  say so.

## 2026-12-30

Added a separate validation dataset, linked from the map and 101 area pages. It records the
alignment of review dates and phenomena, a focused check of water and waves, model comparisons,
and the separate historical search at fid-649. Existing human reviews and episode classes are unchanged.

## 2027-01-01

- A data file that fails to load is asked for again, twice. When a file of the current record still
  cannot be read, the map, the episode list and the area pages say so and offer a reload; the map
  used to show the archive alone, without a word. The tables are unchanged.

## 2027-01-02

- The relief behind the maps is the IGR Map from the GEBCO 2026 Grid (about 500 m) instead of Natural
  Earth, on the map page and on the area pages; outlines are drawn dark on a light edge to show on it.
- The world map can be moved half a turn beyond its east and west ends, with the areas repeated
  there, so that an area next to an end can be opened. The tables are unchanged.
