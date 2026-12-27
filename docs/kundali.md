# Kundali page

Open /kundali after starting the app with npm run dev. The page runs the
vedic-kundali and vedic-panchanga calculations locally in the browser. No
astrology service, geocoder or new environment variables are needed.

## Checks

Run npm run test:kundali and npx tsc --noEmit --incremental false.
Run npm run build for a production build.

## Calculation conventions

The chart uses the Lahiri sidereal zodiac and whole-sign houses. The library
uses approximate astronomical calculations and mean lunar nodes. Dates are
limited to 1800–2050. The time-unknown option uses noon and can substantially
change the ascendant, houses and timing. Verify results against a trusted
ephemeris before relying on precise degrees or timing.

Mangal checks houses 1, 2, 4, 7, 8 and 12 from both the ascendant and Moon.
Kalsarpa checks whether all seven classical planets occupy one side of the
Rahu–Ketu axis. Sade Sati checks current Saturn against the natal Moon sign.
Yoga and dignity checks use simplified sign-based rules. Exceptions, planetary
strength and other traditional interpretations are not evaluated.

## Locations and profiles

Edit src/data/indian-cities.json to maintain the offline location list. See
src/data/KUNDALI-DATA.md for source attribution and coordinate limitations.
The list is not guaranteed to include every current taluk or exact coordinates.
Use manual latitude, longitude and IANA timezone for a precise birthplace.

Saved profiles remain in this browser's local storage and can be removed from
the page. WhatsApp sharing opens only when selected. The booking link stores
the selected name, Rashi, Nakshatra and Pada in session storage for the
editable online-puja booking form.
