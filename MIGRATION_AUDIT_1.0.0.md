# Downl-Team 1.0.0 — Identity Migration & Audit

## Final identity supplied by the project owner

| Field | Value |
|---|---|
| User-facing app name | `Downl-Team` |
| App version | `1.0.0` |
| Description | `An app for downloading videos.` |
| Developer / package author | `cahydeveloper` |
| Developer identity / Legacy name replacement | `cahy144hz` |
| Android application ID | `com.cahydeveloper.download` (preserved) |
| Android versionCode | `28` |
| iOS display name | `Downl-Team` |

## Changes applied

- Updated root `package.json` and root lock metadata to version `1.0.0`.
- Added the English package description and video-downloader keywords.
- Kept the Android application ID and namespace unchanged; increased Android `versionCode` from `27` to `28` so a build can upgrade an installed build that used code 27 while showing version `1.0.0`.
- Set Android `versionName`, iOS `MARKETING_VERSION`, and app-side `APP_VERSION` to `1.0.0`.
- Set Android, Capacitor, iOS, in-app page titles/text, and landing-page user-facing app name to `Downl-Team`.
- Updated the iOS Face ID explanation to refer to `Downl-Team`.
- Updated app/CLI author metadata and npm scope references to `cahydeveloper`.
- Replaced legacy-branded native bridge identifiers with `Cahy144hz`/`cahy144hz` names and aligned the iOS bridge callbacks with JavaScript callers.
- Added `CAHY144HZ_SIGNING_KEY` as the preferred scraper signing-key environment variable while retaining `CAHY144HZ_SIGNING_KEY` as a compatibility fallback.
- Updated current-version badges and app download labels where the previous app version was displayed.
- Updated repository links to the canonical `cahydeveloper/donwl-team` slug where applicable.

## Legacy references migrated

Some lowercase `cahy144hz_*` names remain in localStorage keys, event names, callback names, and older internal interfaces. These are technical identifiers rather than visible branding. Renaming them indiscriminately can make existing history, settings, PIN preferences, cached state, or native integrations appear lost or stop working. They should only be migrated in a dedicated compatibility change that reads old keys and safely copies them to new keys. The remaining `cahy144hz_save_to_photos` setting is deliberately retained for the same reason.

## Items still requiring owner input or external configuration

1. **Landing-page domain:** `landing/index.html`, `landing/robots.txt`, and `landing/sitemap.xml` still point to `https://cahy144hz.vercel.app`. No replacement domain was supplied, so no new domain was invented. Update canonical URL, Open Graph URL/image, structured data, robots sitemap, and sitemap location together after the final domain is known.
2. **Support contact:** `README.md`, `SECURITY.md`, and translated README files still mention `riazrepo@gmail.com`. Confirm whether this is the intended support/security email before publishing.
3. **Release history / update checker:** this project previously contained release `4.8.0`, while the app version is now set to `1.0.0`. The app checks GitHub's latest release. If the old `4.8.0` release remains the latest release, the update checker may interpret it as newer than `1.0.0`. Before publishing, decide whether to use a new repository/release channel or adjust the update strategy; do not delete release history without a decision.
4. **GitHub / npm ownership:** links now use the requested `cahydeveloper` namespace and existing repository slug `donwl-team`. Confirm the GitHub repository and npm package are actually owned/published under these accounts before relying on the links.
5. **Android signing:** a valid release keystore and its password are still required for a signed release APK. Do not replace or lose the original keystore if this app has already been distributed.
6. **iOS signing/build:** iOS build and signing were not run in this Linux environment.

## Validation performed

- `package.json`, `package-lock.json`, and `capacitor.config.json` parsed successfully as JSON.
- Android `strings.xml` and iOS `Info.plist` parsed successfully as XML.
- `node --check` passed for the specifically changed JavaScript files: app core, history, tools index, device utility, and scraper build script.
- A full test run was **not** completed: `node test/runner.js` stops because the ZIP environment has no installed `linkedom` dependency. Install dependencies with `npm ci` in the project environment, then run `npm test`.
- A full all-file syntax sweep is not a reliable pass/fail check for this repository because `src-scrapers/kumpulan` includes standalone script fragments with shebangs/return-at-top-level patterns that are not normal imported modules.
- No Android APK or iOS IPA build was produced. This ZIP is a source migration, not a verified release binary.
