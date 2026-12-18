# Evidence behind EST Park

Study window • 18–19 December 2026, Nagpur. This is a desktop study, with no new field counts. The [feasibility paper](feasibility.pdf) explains the historical parking figures and shows the streets screened. The [street review](street-review.pdf) documents the visual checks, exclusions and clearance test. The proposed validation target in the first paper has no measured score yet. Early pilot configurations in those papers are superseded by the paired experiments in this repository.

## What each image and video contributed

The two live-looking views on the page are a browser rendering of recorded SUMO tracks. They contain no camera footage. We used the following external material as visual context only. Timestamps below are playback offsets. Publication dates need not equal recording dates. Links point to the original publishers. We did not redistribute their frames.

| Source | What we inspected | How it affected the design |
|---|---|---|
| [Sitabuldi walk, 3 Aug 2025](https://www.youtube.com/watch?v=2swRYp8mXuE&t=388s) | July afternoon, 06:28 storefront and [06:33 two-wheeler sign](https://www.youtube.com/watch?v=2swRYp8mXuE&t=393s) | Compare Shree Narayan Bhandar frontage with the May view. Two-wheelers and shoppers compete for edge space. Keep classes separate. |
| [Bardi, 18 Jan 2026](https://www.youtube.com/watch?v=OK484lU1_e8&t=57s) | 00:57 and [06:01](https://www.youtube.com/watch?v=OK484lU1_e8&t=361s) | Sellers and pedestrians use the roadside. Time of day unverified. Do not turn apparent gaps into inventory. |
| [Dharampeth walk, 24 Dec 2025](https://www.youtube.com/watch?v=wCKyBXh5FMs&t=11s) | 00:11 and [04:07](https://www.youtube.com/watch?v=wCKyBXh5FMs&t=247s), described as 7 am | Shows parking and divided traffic along the walk. Cannot calibrate the evening peak. |
| [Shop video, 15 Oct 2026](https://www.youtube.com/watch?v=QsDfxgwaTls&t=23s) | 00:23 and [00:38](https://www.youtube.com/watch?v=QsDfxgwaTls&t=38s) | Excluded indoor samples. No street inference. |

### Street View log

The [complete link table](sources.csv) includes coordinates, headings and panorama IDs where recorded. Dates are those seen in the review. Google may now open a different panorama. No geometry was traced from the images. **Survey codes S1–S3 in this section refer to streets. The simulation reuses those labels for separate trial rows outside the Modi lanes.** They do not identify the same places.

| Street reference | View date | Observation and decision |
|---|---|---|
| S1, Modi No. 1 | May 2025 | Shop steps, wall, drain and pedestrian conflict. Exclude car bays. |
| S2, Modi No. 2 | March 2026 | School entrance and mixed traffic. Exclude car bays. Discard the indoor April 2026 search result. |
| S3 / S3b, Modi No. 3 | May 2025 | Scooters, drains and interrupted frontage. Closed shutters cannot establish clearance. |
| MS, Main Road | May 2025 | Check frontage against the market walk. Keep parking guidance outside the inner lanes. |
| D1, WHC northern cross street | May 2025 | Two-wheelers on both edges, turning traffic and pedestrians. Check both sides. |
| D2, Om Shanti Road | May 2025 | A car along a wall suggests an inspection point. Keep gates and turns clear. |
| D3 / D3b / D3c, near 2nd Lane | May 2025 | Residential driveways and parked cars on both edges. Alignment uncertain. Reject a continuous fixed row. |
| WHC, West High Court Road | March 2026 | Context for approach conditions only. No matched evening vacancy sample. |

## OpenStreetMap sources

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The OSM extracts and derived geographic data remain available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). No raster tile imagery was used. The two PNGs are snapshots of our renderer. Each feasibility map is a custom drawing. The snapshots and query receipts distinguish original hashes from the geometry-only public files.

- [Road query](roads-receipt.json) and [context query](context-receipt.json). Database timestamp 17 December 2026, 21:20:51 UTC. Downloads on 18 December at 13:33 and 14:28 UTC. The receipts give exact Overpass queries, bounding boxes, endpoint, counts and original file digests.
- [osm.json](osm.json) retains geometry and the road classification. [context.json](context.json) retains geometry and rendering categories for buildings, railways, leisure, land use and natural features. Unneeded POI metadata was stripped. Coordinates use local offsets of 103900 m per longitude degree and 111200 m per latitude degree.
- Dharampeth origin 79.060 E, 21.142 N. Selected ways 1009546551, 27210626, 28463240, 27118500. Sitabuldi origin 79.0835 E, 21.1435 N. Selected ways 27110922, 1262068578, 505256808, 779091486, 28462055. See the exact point slices, extensions, reverse links, lane counts and gate offsets in [network](model.py). Feeder endpoints are extended for boundary entry. The two case JSONs give lane shapes, trial offsets and capacities. Ghost roads in the backdrop carry no simulated demand.
- [Street checklist](Street-audit.csv) lists the six original approaches, endpoints, OSM ways and unknown widths. No legal inventory or live availability was verified. The assumed 3.35 m model lane width is a simulation input. Check effective width after the parked vehicle, footpaths, turning envelopes, driveways and emergency clearance. A nominal 2 × 6 m car space would need at least 24 m for four before access buffers. Remove any row that fails. The simulation does not measure reversing, pedestrian movement or the width remaining on a real street.

## Evidence versus assumptions

The research PDFs index the source tables and reports. [Sources](sources.csv) includes mobility plans, street design guidance, the reported parking rules and plaza, market access, hawker reports, parking changes, older two-way arrangements and the dated local news. A March 2024 Gokulpeth tender drawing was indexed but its original URL returned 404. No inferred clear width was imported. Historical 2013 tables have inconsistent totals. The 2024 programme reported parked counts on specific survey stretches and time windows. For example, Variety Chowk to Lota Pul had six cars and 128 two-wheelers in the cited window. These are counts of parked vehicles, not vacancies or rates of shopping arrivals. The reported Sitabuldi facility with 22 car and 240 two-wheeler spaces is context only. Neither P1 nor P2 is asserted to be that facility.

[Vehicle mix](vehicle-mix.json) documents source priors and normalization. The starting shares in percent are 23.978 cars, 63.784 motorised two-wheelers, 5.375 autos, 1.438 buses, 2.247 goods and 3.178 slow vehicles. These weights apply to passing demand. Shopper volumes, routes, dwell, behaviour, access and starting free stock are experimental assumptions. No individual trip was tracked.

| Input | Dharampeth | Sitabuldi |
|---|---:|---:|
| Shopper cars / bikes | 60 / 126 | 52 / 134 |
| Other trips | 1431 | 1265 |
| P1 car / bike spaces available | 6 / 34 | 11 / 40 |
| P2 car / bike spaces available | 10 / 28 | 9 / 32 |
| Managed car rows S1, S2, S3 | 4 each | 4 each |
| Managed bike row B | 10 | 10 |

## Experiment and interpretation

- SUMO 1.27 with TraCI. Left-hand network, 68 s signal cycle, 0.5 s simulation step, no teleporting. Same 20-minute scheduled demand per pair. Seed 23423 for the main run. Short and long stays range from 180 to 2100 seconds. Runs drain after the arrival window. Replay samples 871 frames per arm, seconds 300–1170 inclusive, with interpolation. The whole-run tables include departures beyond the visible window.
- Ordinary drivers try P1, with a 45% search draw for P2. In the guided arm the uptake draw is 76%. App drivers try P1, P2, then S1, S2, S3 for cars or B for bikes. Other drivers can follow signs to P1, P2 and then the downstream S3 or B. They commit at the access point within about 19 m. Those with short stays can instead obstruct a lane if a position is free, using risk draws of 35% for cars and 18% for bikes. This behavioural rule is assumed. No mode shift is enabled.
- Simulated no-shows use 120-second placeholder holds on available P1 car stock at seconds 1, 480 and 840. The separate APK illustrates ETA, grace period, check-in, departure and walk-ins. It uses recorded decisions plus a one-space exercise. There is no server connection.
- Sitabuldi west routing applies to guided P2, S3 and B trips. Main, split and west diverted 0, 31 and 64 such trips respectively. Dharampeth also tests withdrawal of S1 at 600 s. Other tests vary demand by factors 0.78 and 1.15, remove the bays or P2, and use seeds 541 and 817. These are sensitivity tests, not confidence bounds.
- Managed = both lots + trial visits. Visitors = managed + lane stops + exits. Through time is scheduled entry to exit for non-shoppers including delayed entry. Local is the local and cross-street subset. P95 is the value at or below which 95% of passing times fall. Access is scheduled entry to stop for shoppers who stopped, including lane stops. Blocked is summed lane-stop vehicle-minutes. The mean can change with the group that stops. See [audit.py](audit.py) for conservation, stop matching, boundary, capacity, warning and motion checks.
- Test the design against matched arrival, gate, refusal, occupancy and diversion counts before claiming real savings. Repeat on separate dates, include off-map detours, audit sign compliance, and check clearances with the responsible authority and affected residents.
