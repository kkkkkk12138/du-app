import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const workflowPath = resolve('.github/workflows/android-demo-apk.yml');
const gradlePath = resolve('android/app/build.gradle');

let workflow;
let gradle;
try {
  workflow = readFileSync(workflowPath, 'utf8');
  gradle = readFileSync(gradlePath, 'utf8');
} catch {
  console.error(`Missing workflow or Gradle config: ${workflowPath}, ${gradlePath}`);
  process.exit(1);
}

const workflowRequirements = [
  ['manual trigger', 'workflow_dispatch:'],
  ['main branch trigger', 'branches: [main]'],
  ['release permission', 'contents: write'],
  ['Node.js 22', 'node-version: 22'],
  ['JDK 17', 'java-version: 17'],
  ['deterministic npm install', 'npm ci'],
  [
    'release APK build',
    './gradlew :app:assembleRelease -PDU_DEMO_SIGNING=true --no-daemon',
  ],
  [
    'release APK output',
    'android/app/build/outputs/apk/release/app-release.apk',
  ],
  ['embedded JS bundle check', 'assets/index.android.bundle'],
  ['checksum generation', 'sha256sum'],
  ['artifact upload', 'actions/upload-artifact@v4'],
  ['artifact download before release', 'actions/download-artifact@v4'],
  ['permanent release creation', 'gh release create'],
];

const gradleRequirements = [
  ['demo signing property', 'project.hasProperty("DU_DEMO_SIGNING")'],
  ['demo signing condition', 'if (useDemoSigning) {'],
  ['demo debug signing', 'signingConfig signingConfigs.debug'],
];

const forbiddenWorkflowFragments = [
  ['debug APK build', './gradlew :app:assembleDebug --no-daemon'],
  ['debug APK output', 'android/app/build/outputs/apk/debug/app-debug.apk'],
];

const missing = [
  ...workflowRequirements
    .filter(([, fragment]) => !workflow.includes(fragment))
    .map(([label, fragment]) => [label, fragment, workflowPath]),
  ...gradleRequirements
    .filter(([, fragment]) => !gradle.includes(fragment))
    .map(([label, fragment]) => [label, fragment, gradlePath]),
];

const forbidden = forbiddenWorkflowFragments.filter(([, fragment]) =>
  workflow.includes(fragment),
);

if (missing.length > 0) {
  for (const [label, fragment, path] of missing) {
    console.error(`Missing ${label} in ${path}: ${fragment}`);
  }
}

if (forbidden.length > 0) {
  for (const [label, fragment] of forbidden) {
    console.error(`Forbidden ${label}: ${fragment}`);
  }
}

if (missing.length > 0 || forbidden.length > 0) {
  process.exit(1);
}

console.log('Android demo workflow contract is valid.');
