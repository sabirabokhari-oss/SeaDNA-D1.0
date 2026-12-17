# SeaDNA thermal layer

Open index.html and choose Marine atlas. Historical month and year are independent of the fishing comparison. The embedded copy supports file previews. Publish the contents of this folder at the site root.

The bundled regional series are historical coastal proxies from SeaTemperature.info. Click the source in the badge for the corresponding monthly table. Each reference is the 2017–2023 mean for that calendar month rounded to 0.1 °C. Each monthly pair contains the observed monthly mean and its departure from that reference, in °C. Rectangles used to assign a coast are approximate. Offshore and inland selections can share the same coastal proxy.

## Rebuild with Copernicus Marine

In this folder use Python 3.11 or later and a Copernicus Marine account. Run these commands locally. Never put login details in site files.

    python -m pip install copernicusmarine numpy
    copernicusmarine login
    python refresh_sst.py

The script replaces the JSON and embedded copy only after validating both regions. It uses daily OSTIA foundation SST from SST_GLO_SST_L4_REP_OBSERVATIONS_010_011, cosine-latitude weighted over valid water cells, then averages days equally per month. See refresh_sst.py for the two extraction rectangles. The script requires network access. The shipped data have not undergone this replacement.

## Interpretation

SeaDNA compares monthly SST with the maximum of the 12 reference means. The three labels are a screening heuristic. Short-term heatwaves, depth, local acclimatization and accumulated degree heating weeks are unresolved. OBIS results describe historical records in the selected square across years. The screening groups are illustrative and are not a complete vulnerability assessment.
