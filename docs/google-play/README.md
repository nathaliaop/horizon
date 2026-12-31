# Putting horizon on Google Play

What is ready, what only the owner of the account can do, and in which order. Nobody else sees the app: it goes to the **internal test**, which takes up to 100 invited people, has no public page and does not need the 12 testers that a public release asks for.

There are two files, under one name (`app.horizonclimb`):

| File | What it is |
| --- | --- |
| `helper/app/build/outputs/bundle/release/app-release.aab` | The phone: horizon itself, plus sleep, steps and weight from Health Connect |
| `helper/watch/build/outputs/bundle/release/watch-release.aab` | The watch |

## 1. Make the files

It needs Java 21 and the Android SDK. `signing/` is not in GitHub on purpose: it holds the **upload key**, which only proves to Google that an update comes from you.

No `signing/` folder? Before the first upload, just make a new one:

```bash
mkdir -p signing && openssl rand -hex 24 > signing/password && keytool -genkeypair -keystore signing/horizon.jks -alias horizon -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=horizon" -storepass "$(cat signing/password)" -keypass "$(cat signing/password)"
```

Lost after the first upload? Google Play replaces it: Play Console, app signing, "Request upload key reset". Nothing on the phones changes.

```bash
cd helper && HORIZON_KEYSTORE="$PWD/../signing/horizon.jks" HORIZON_KEYSTORE_PASSWORD="$(cat ../signing/password)" HORIZON_BUILD=$(( ($(date +%s)-1767225600)/60 )) ./gradlew :app:testDebugUnitTest :watch:testDebugUnitTest bundleRelease
```

`HORIZON_BUILD` is the number of minutes since 2026, so every build has a higher number than the last. The phone takes the even ones and the watch the odd ones.

## 2. The account (only you)

1. Open <https://play.google.com/console/signup>, a personal account. Google asks for a one-time fee of 25 dollars, an identity document and a phone number.
2. Create app: name `horizon`, type app, free.

## 3. The phone, internal test (only you)

1. Test and release, Testing, Internal testing, Create new release. Accept Google's own signing key, and upload `app-release.aab`.
2. Testers: a list with your own Google address, the one of the phone. Copy the link of the test, open it on the phone, accept, and install.
3. Copy the **SHA-256 of the app signing key** (it is under app signing, not the one of the upload key) and add it as a second line in `sha256_cert_fingerprints` of [`public/.well-known/assetlinks.json`](../../public/.well-known/assetlinks.json). Push. Until then horizon works, but with the address bar of the browser on top.
4. Open horizon, Settings, Watch, Connect. Allow everything, also reading in the background.
5. Remove the old horizon icon that the browser put on the phone. The login and the days stay, because both use the same browser.
6. In the settings of the phone, Health Connect, App permissions: Samsung Health may write Sleep and Steps, and Unique Health may write Body measurements. It is there even when the app itself has no menu for it.

## 4. The watch (only you)

1. Advanced settings, Form factors, add Wear OS. Google wants one picture of the watch: `helper/watch/build/screens` has them after the tests.
2. Internal testing has a track of its own for Wear OS. Upload `watch-release.aab` there, with the same testers.
3. Install it from Google Play on the watch. Then horizon, Settings, Watch, App on the watch, Connect: type the six digits on the watch.

## 5. What Google asks, and the answers

Some of these forms may only appear for a wider test. The menus of the Play Console move around, so search by name.

| Question | Answer |
| --- | --- |
| Privacy policy | <https://horizon-climb.vercel.app/privacy.html> |
| Ads | No |
| Access | Behind a login that only lets the owner in. Say that it is a personal app in an internal test |
| Age | 18 and over |
| Health apps | Activity and fitness, nutrition and weight, sleep |
| Health Connect, sleep | Fills in the night in the diary, so it does not have to be typed |
| Health Connect, steps | Fills in the steps of the day, against the step goal |
| Health Connect, weight | Fills in the weigh-in from the scale, for the trend and the water goal |
| Health Connect, in the background | New data is in the diary when horizon opens, without opening another app first |
| Foreground service of the type `health` (watch) | A guided walk and run session that the person starts. It buzzes when to run and when to walk, also with a dark screen, and ends when they tap Finish. Stopping it early would lose the session. It reads no sensor |
| Data collected | Health and fitness, email address, photos. For the app to work, not shared for ads, encrypted on the way, can be erased on request |

**Short text:** Your days, one small step at a time.

**Long text:** horizon is a calm health diary. Food, water, sleep, training, weight and meds in one place, with a mountain that you climb with what you do each day. Sleep, steps and weight arrive by themselves from Health Connect, if you allow it.

**Pictures:** `feature.png` here, `public/dusk-512.png` as the icon, and `docs/screenshots` for the phone. All of them show invented days.

## 6. Later updates

- **Screens, texts, rules:** nothing to do here. A push to `main` changes the website, and the app shows the website.
- **The phone part** (Health Connect, the icon, how it opens): raise `PHONE` in `helper/app/build.gradle`, build, upload to the same track. Once it is out, add a line to `PHONE_NEWS` in `src/domain/phone.ts`: that puts the dot on the gear of phones that still have the old one.
- **The watch:** build and upload. Watches update by themselves.
- Google asks for a newer `targetSdk` about once a year. Raise `compileSdk` and `targetSdk` in both `build.gradle` files, run the tests, upload.
