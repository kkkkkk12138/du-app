# Android Demo APK Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Automatically build DU's Android demo APK and publish permanent downloads through GitHub Releases.

**Architecture:** A single GitHub Actions workflow builds the existing Debug variant on pushes, pull requests, and manual runs. A repository validation script statically checks the workflow contract; manual runs additionally create an immutable GitHub Release with the APK and SHA-256 checksum.

**Tech Stack:** GitHub Actions, React Native 0.86, Node.js 22, JDK 17, Gradle, Node.js validation script

---

### Task 1: Add a failing workflow contract test

**Files:**
- Create: `scripts/validate-android-demo-workflow.mjs`
- Modify: `package.json`

- [ ] Add a Node script that reads `.github/workflows/android-demo-apk.yml`
  and fails when the file or required workflow fragments are absent.
- [ ] Add `test:android-workflow` to `package.json`.
- [ ] Run `npm run test:android-workflow` and verify it fails because the
  workflow does not exist.

### Task 2: Implement the APK workflow

**Files:**
- Create: `.github/workflows/android-demo-apk.yml`

- [ ] Add push, pull-request, and manual triggers with path filtering.
- [ ] Grant only `contents: write`, which is required to create Releases.
- [ ] Set up Node 22, Temurin JDK 17, npm cache, and Gradle cache.
- [ ] Install dependencies with `npm ci`.
- [ ] Build `:app:assembleDebug`.
- [ ] Rename the APK, generate SHA-256, and upload both as an Actions artifact.
- [ ] On manual runs, create an immutable `android-demo-{run_number}` Release
  with both files.
- [ ] Run `npm run test:android-workflow` and verify it passes.

### Task 3: Document installation and limitations

**Files:**
- Modify: `README.md`

- [ ] Add a direct Releases link and Android installation steps.
- [ ] Explain that the APK is a debug-signed demo, not a store release.
- [ ] Explain that Android may request permission to install from the browser or
  file manager and that the package does not expire.

### Task 4: Verify and publish

**Files:**
- Verify all files above

- [ ] Run `npm run test:android-workflow`.
- [ ] Run `npm test -- --runInBand`.
- [ ] Run `npm run lint`.
- [ ] Commit on `codex/android-demo-apk`.
- [ ] Push the branch and merge through GitHub.
- [ ] Manually run **Android Demo APK** from the Actions tab.
- [ ] Confirm the Release contains one APK and one SHA-256 file.
