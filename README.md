# EST Park · Nagpur

**Can shoppers reach a space without blocking the market road?** We tested that question in two small SUMO networks. The maps show recorded traffic. The Android prototype lets you try a booking and see how someone without the app can still park.

## Junction 2027 · Round 1

**Problem 1 · Hidden Parking in Nagpur’s Side Lanes**

[Watch the submitted film on Google Drive (2 min 24 sec)](https://drive.google.com/file/d/1M14QmjOCjmus1f3-Vzy526dzqjNs4Ky_/view?usp=drive_link) · [Try the live demo](https://estmobility.in/park/) · [Open the technical guide](guide.pdf)

Follow a shopper from Khamla to Dharampeth. When both car parks fill up, the app offers a temporary bay and shows the walk to the shops. Drivers without the app follow removable signs and check in with a coordinator. The comparison below shows what happened to traffic in both simulated markets.

## Try the prototype

[Backup video (MP4)](https://estmobility.in/park/est-park.mp4) · [Narration](narration.txt) · [English captions](captions.srt) · [Video checksums and duration](movie-check.json)

1. On your first visit, choose **Take a tour** or **Explore myself**. Use **Guided tour** to restart the six steps at any time. Direct links to a section bypass the welcome prompt. Try day and night, follow one car, and tap the information buttons and chart labels. The hosted page uses the existing site theme clock. The source preview includes a small independent version of that rule.
2. In the [Android demo](https://estmobility.in/park/est-park.apk) use **test** for both fields. Select Dharampeth, 6 pm, car. Check the green space in row S1 and confirm. Preview reminders, check in and try two successive extensions. The second is refused. Simulate a gate exit to return the space.
3. Try 6:30 pm to see later openings. Try Sitabuldi at 11 am by bike. To test walk-ins, use Ground coordinator before confirming. A walk-in has no advance hold.
4. Compare the fixed app examples with the separate traffic study. Notifications are in-app previews. There is no real login, push service, traffic API, sensor or live reservation. The narration uses a synthetic Indian English voice with original background music. The film uses the new app views and recorded simulation. Its illustrative distances and travel times are not trip measurements.

## One market, two ways to park

With the app, check the main lot (P1), the alternative (P2), then a suitable temporary row. Hold a space until two minutes after the expected arrival. Check in. A verified exit returns the space. With no app, follow removable signs and check in with a coordinator on arrival. Walk-ins have no advance hold. The app is an offline exercise. No sign, lot, inventory count or permission is live.

## What happened in the model?

Each arm has 186 shopping trips. Counts below are visits over the run. The same space can serve more than one shopper.

|Market and local start|Designated parking|Of which trial rows|Stopped in traffic|Left without parking|Mean through time|Mean local through time|
|---|---:|---:|---:|---:|---:|---:|
|Dharampeth, 6 pm|119 → 157|0 → 26|14 → 3|53 → 26|200.8 → 157.0 s|188.3 → 188.6 s|
|Sitabuldi, 11 am|135 → 180|0 → 21|20 → 6|31 → 0|220.4 → 174.6 s|193.4 → 230.0 s|

**The trade-off matters.** At Sitabuldi the main-entry strategy took 401.4 seconds for local through traffic, the split approach 366.1 seconds and the west approach 230.0 seconds. The last still cost roughly 37 seconds against normal parking. The model excludes detours before network entry. In Dharampeth 26 shoppers still left without parking. Guidance, access and supply change together. The no-bays and other paired runs help test their contribution.

### Dharampeth
![Two recorded Dharampeth maps](Dharampeth.png)

### Sitabuldi
![Two recorded Sitabuldi maps](Sitabuldi.png)

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Maps are EST renderings with simplified links, simulated vehicles and hypothetical inventory. See [OSM inputs and changes](RESEARCH.md). The [six-road review](street-review.pdf) and [feasibility paper](feasibility.pdf) predate the current runs. Their early scenarios explain why the study changed.

## Evidence

- [Primary runs](Four-scenarios.csv) and [34 simulation results](Sensitivity.csv) including adverse outcomes. [Audit counts](checks.json) and [run definitions](suite.py).
- [Reproduce the study](BUILD.md) · [Research log and video timestamps](RESEARCH.md), [street checklist](Street-audit.csv), [vehicle assumptions](vehicle-mix.json) and [source register](sources.csv).
- [Simulation](model.py), [replay builder](render.mjs), [page](index.html), [app](app.html), [activity](ParkActivity.java) and [checksums](SHA256SUMS.txt).

**Scope.** These results test a parking policy under assumed demand and supply. No on-street trial, validated parking capacities, measured prediction accuracy or official approval is claimed. The six street references are inspection candidates only. Access checks, physical clearances and resident agreement come before a pilot.
