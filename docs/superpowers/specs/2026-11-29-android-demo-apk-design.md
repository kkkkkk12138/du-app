# Android Demo APK Distribution Design

## Goal

Publish an installable Android demo of DU directly from GitHub without an app
store. The APK must remain downloadable from GitHub Releases and must not have
the seven-day expiry associated with free iOS development signing.

## Scope

- Keep the existing React Native Android application unchanged.
- Build an Android Debug APK with the repository's checked-in debug keystore.
- Run a build check for pushes and pull requests that affect Android or
  JavaScript application code.
- Allow the repository owner to run the workflow manually and create a
  permanent GitHub Release containing the APK and its SHA-256 checksum.
- Document download, installation, upgrade, and demo-signing limitations.

The workflow does not create a production-signed package, publish to an app
store, or expose production signing credentials.

## Distribution Model

The workflow has two output paths:

1. Push and pull-request runs upload a short-lived Actions artifact for build
   verification.
2. A manual `workflow_dispatch` run uploads the same verified APK to a uniquely
   tagged GitHub Release. Release assets remain available until the release is
   explicitly deleted.

The release tag uses the immutable Actions run number:
`android-demo-{run_number}`. The APK filename includes the app version and run
number so downloaded files are distinguishable.

## Build Environment

- Ubuntu GitHub-hosted runner
- Node.js 22, matching the repository engine constraint
- Temurin JDK 17, compatible with the React Native Android toolchain
- npm dependency cache and Gradle cache
- `npm ci`
- `./gradlew :app:assembleDebug --no-daemon`

The checked-in `android/app/debug.keystore` signs the demo APK. This makes the
APK installable indefinitely and allows later demo builds signed by the same
key to replace earlier demo builds.

## Security and Product Boundaries

The debug keystore is public and therefore unsuitable for store distribution,
trusted production updates, or any security-sensitive release claim. The
release notes and README must label the package as an Android demo.

No JKS, passwords, production keystore properties, user data, or service
credentials are added to GitHub.

## Validation

A repository script validates the workflow contract: supported triggers,
minimum permissions, Node and Java versions, debug build task, artifact upload,
checksum generation, and release creation. Existing lint and Jest tests remain
part of the local verification.

The workflow itself is finally validated by a successful GitHub Actions run and
a downloadable APK Release asset.
