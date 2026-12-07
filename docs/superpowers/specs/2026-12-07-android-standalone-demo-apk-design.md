# Android Standalone Demo APK Design

## Problem

The published Android Demo #2 was built with `assembleDebug`. React Native treats
the debug variant as debuggable and skips bundling JavaScript, so an installed APK
tries to load from Metro and fails away from the development computer.

## Selected Approach

Build the demo with the Release variant so React Native bundles JavaScript and
assets into the APK. Gate use of the repository's public debug keystore behind a
dedicated Gradle property used only by the demo workflow. Normal store release
builds continue to use `keystore.properties` and are not silently signed with the
demo key.

Alternatives rejected:

- Keep Debug and manually inject a bundle: fragile because debug runtime behavior
  still assumes development tooling.
- Add a new product flavor: stronger isolation but unnecessary complexity for one
  distribution channel.

## Build Flow

1. GitHub Actions runs `assembleRelease` with the demo-signing property.
2. Gradle selects the public debug signing config only for that invocation.
3. CI verifies `assets/index.android.bundle` exists inside the resulting APK.
4. CI renames the APK, generates SHA-256, and uploads the artifact.
5. Manual workflow runs publish a permanent GitHub Release.

## Release Handling

- Keep Android Demo #2 for traceability and mark it deprecated with a direct link
  to the corrected release.
- Publish the corrected build as Android Demo #3.
- Update README wording from Debug APK to demo-signed Release APK.

## Tests

- The workflow contract must require `assembleRelease`, demo signing, the release
  output path, and an APK bundle-content check.
- The contract must reject `assembleDebug` and the debug APK output path.
- Existing lint and Jest suites must remain green.
- Before publication, inspect the built APK and confirm
  `assets/index.android.bundle` is present.

## Non-Goals

- This does not create a production Android signing key.
- This does not make the APK suitable for Google Play or Chinese Android stores.
- This does not change application data, package ID, or product behavior.
