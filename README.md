# DalmaFit

Gym diet from your own Odia kitchen. Website + installable app (PWA).

- Website: index.html
- App: app/

## Android app

`.github/workflows/android.yml` builds the Android app on every change to `app/` and publishes the
APK at https://github.com/routrayabinash/DalmaFit/releases/latest. It wraps the same web app with
Capacitor and adds Garmin sync: the Garmin Connect app shares watch data to Android Health Connect,
and DalmaFit reads only Garmin Connect's records (steps, sleep, resting heart rate, calories, weight).
`android-build/debug.keystore` is a test signing key for family testing only; use a private key
(GitHub secret) before publishing on the Play Store.
