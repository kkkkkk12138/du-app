# Android Standalone Demo APK Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish an Android demo APK that embeds the React Native JavaScript bundle and starts without Metro.

**Architecture:** Build the existing Release variant while enabling the public debug signing key only through a dedicated CI property. Extend the workflow contract and inspect the APK archive so a missing JavaScript bundle blocks publication.

**Tech Stack:** React Native 0.86, Gradle, GitHub Actions, Node.js contract validator

---

### Task 1: Add the failing standalone-APK contract

**Files:**
- Modify: `scripts/validate-android-demo-workflow.mjs`
- Test: `scripts/validate-android-demo-workflow.mjs`

- [ ] **Step 1: Require a Release build, gated demo signing, and bundle inspection**

Read both the workflow and `android/app/build.gradle`. Require these fragments:

```js
['release APK build', './gradlew :app:assembleRelease -PDU_DEMO_SIGNING=true --no-daemon'],
['release APK output', 'android/app/build/outputs/apk/release/app-release.apk'],
['embedded JS bundle check', 'assets/index.android.bundle'],
['demo signing property', 'project.hasProperty("DU_DEMO_SIGNING")'],
['demo debug signing', 'signingConfig signingConfigs.debug'],
```

Reject these workflow fragments:

```js
const forbidden = [
  ['debug APK build', './gradlew :app:assembleDebug --no-daemon'],
  ['debug APK output', 'android/app/build/outputs/apk/debug/app-debug.apk'],
];
```

- [ ] **Step 2: Run the contract test and verify RED**

Run:

```bash
npm run test:android-workflow
```

Expected: FAIL because the workflow still runs `assembleDebug` and the Gradle file lacks `DU_DEMO_SIGNING`.

- [ ] **Step 3: Commit the failing contract**

```bash
git add scripts/validate-android-demo-workflow.mjs
git commit -m "test: require standalone Android demo APK"
```

### Task 2: Build a self-contained demo Release APK

**Files:**
- Modify: `android/app/build.gradle`
- Modify: `.github/workflows/android-demo-apk.yml`
- Modify: `README.md`
- Test: `scripts/validate-android-demo-workflow.mjs`

- [ ] **Step 1: Add property-gated demo signing**

Define:

```groovy
def useDemoSigning = project.hasProperty("DU_DEMO_SIGNING") &&
    project.property("DU_DEMO_SIGNING").toBoolean()
```

Configure Release signing:

```groovy
release {
    if (useDemoSigning) {
        signingConfig signingConfigs.debug
    } else if (releaseKeystorePropertiesFile.exists()) {
        signingConfig signingConfigs.release
    }
    minifyEnabled enableProguardInReleaseBuilds
    proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
}
```

- [ ] **Step 2: Switch GitHub Actions to the Release artifact**

Use:

```yaml
- name: Build standalone Android demo APK
  working-directory: android
  run: |
    chmod +x gradlew
    ./gradlew :app:assembleRelease -PDU_DEMO_SIGNING=true --no-daemon

- name: Verify embedded JavaScript bundle
  shell: bash
  run: |
    APK_PATH="android/app/build/outputs/apk/release/app-release.apk"
    unzip -l "${APK_PATH}" | grep -q "assets/index.android.bundle"
```

Copy `android/app/build/outputs/apk/release/app-release.apk` into `dist`.

- [ ] **Step 3: Correct distribution wording**

Describe the artifact as a demo-signed Release APK that embeds its runtime bundle.
Keep the warning that it is not an app-store production build.

- [ ] **Step 4: Run the contract test and verify GREEN**

Run:

```bash
npm run test:android-workflow
```

Expected: `Android demo workflow contract is valid.`

- [ ] **Step 5: Commit the implementation**

```bash
git add android/app/build.gradle .github/workflows/android-demo-apk.yml README.md
git commit -m "fix: bundle JavaScript in Android demo APK"
```

### Task 3: Verify the repository and APK

**Files:**
- Verify: all changed files
- Output: `android/app/build/outputs/apk/release/app-release.apk`

- [ ] **Step 1: Run static and unit checks**

```bash
npm run test:android-workflow
npm run lint
npm test -- --runInBand
```

Expected: all commands pass.

- [ ] **Step 2: Build the standalone APK locally**

```bash
cd android
./gradlew :app:assembleRelease -PDU_DEMO_SIGNING=true --no-daemon
```

Expected: `BUILD SUCCESSFUL`.

- [ ] **Step 3: Inspect the APK payload**

```bash
unzip -l android/app/build/outputs/apk/release/app-release.apk |
  rg 'assets/index.android.bundle'
```

Expected: exactly one embedded `assets/index.android.bundle` entry.

### Task 4: Publish the corrected release

**Files:**
- Remote workflow: `.github/workflows/android-demo-apk.yml`

- [ ] **Step 1: Push commits without rewriting history**

```bash
git push origin main
```

- [ ] **Step 2: Verify the automatic push build**

Expected: Android Demo APK workflow completes successfully and uploads the
standalone APK artifact.

- [ ] **Step 3: Mark Android Demo #2 deprecated**

Change its title or notes to state that it requires Metro and link to Android
Demo #3. Do not delete the release.

- [ ] **Step 4: Run the manual workflow**

Run the workflow on `main`. Expected: Android Demo #3 is published with an APK
and matching `.sha256` asset.

- [ ] **Step 5: Verify public downloads**

Confirm both asset URLs return HTTP 200 and the published APK contains the
embedded JavaScript bundle.
