# Running the challenge project

The GitHub files use a flat layout. The Android manifest, drawable and activity are separate from the website. Use a clean working directory. No hosted credentials, app keys or unrelated website source are required.

## View the recorded study

Use Python 3.12 and Node.js 20 or newer. Run `node render.mjs` to assemble replay.html from the supplied recordings, then `python -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080/ . Serve over HTTP so both frames share an origin. The recording is self-contained and does not depend on third-party map or video services. Source preview uses system fonts. The hosted page uses DM Sans and Manrope. The app and film links target the hosted downloads. The source preview has its own clock script.

## Rerun from the model

Install [Eclipse SUMO](https://sumo.dlr.de/) 1.27.0 including netconvert on PATH. Install matching Python traci and sumolib, or add SUMO's tools directory to PYTHONPATH. Keep local loopback available for TraCI. Use a fresh copy since the suite skips existing run directories and rewrites summary artifacts.

```sh
python suite.py
python audit.py
node render.mjs
node assemble.mjs
```

Check for 34 audited arms, zero warnings and identical demand hashes for paired runs. Compare the new CSVs and checks.json with the supplied copies. The suite creates per-test run folders with case, demand, network, parking definitions, trip, stop, gate, admission and decision evidence. Only the two main comparisons and the Dharampeth closure need frame recordings. The raw SUMO XML files are regenerated locally. The encoded frame streams, counts, and plots are supplied for offline review. Model and render paths have been adjusted for this flat public package. The public OSM extracts preserve all geometry used, dropping unrelated tags. The optional mode-switch branch remains disabled in every experiment.

## Android example

Open demo.html locally to try the same offline interface contained in the APK. To regenerate that file from the offline interface and logo, run `node assemble.mjs`. Use an Android application project with namespace and application ID in.estmobility.park.parkingonly, compile SDK 36, target 35 and minimum 26. Place AndroidManifest.xml under app/src/main, ParkActivity.java under its java/in/estmobility/park/parkingonly directory, park.xml under res/drawable, and demo.html under assets/index.html. Build with your own debug signing identity. Never commit signing files. The distributed APK is a demo build.

Test a guided Dharampeth car trip, hold, check in, verified exit, coordinator walk-in, exit, then a missed Sitabuldi two-wheeler arrival. Version 1.7 uses an illustrative time schedule and numbered space plan. Test both extension outcomes and cancellation. The guided reminders advance on demand. [Field integration](guide.pdf) describes the production work still required.

## Credits

The project uses Eclipse SUMO, TraCI, sumolib, Python, Node.js, browser Canvas and SVG, and an Android WebView. Map sources and licensing are in RESEARCH.md. No proprietary video, image tile, personal trip log, credentials or production services are included. Third-party materials remain with their owners. For original EST source, public access is for challenge review. No additional software licence is granted here.
