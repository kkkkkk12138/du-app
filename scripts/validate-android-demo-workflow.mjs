import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const workflowPath = resolve('.github/workflows/android-demo-apk.yml');

let workflow;
try {
  workflow = readFileSync(workflowPath, 'utf8');
} catch {
  console.error(`Missing workflow: ${workflowPath}`);
  process.exit(1);
}

const requirements = [
  ['manual trigger', 'workflow_dispatch:'],
  ['main branch trigger', 'branches: [main]'],
  ['release permission', 'contents: write'],
  ['Node.js 22', 'node-version: 22'],
  ['JDK 17', 'java-version: 17'],
  ['deterministic npm install', 'npm ci'],
  ['debug APK build', './gradlew :app:assembleDebug --no-daemon'],
  ['checksum generation', 'sha256sum'],
  ['artifact upload', 'actions/upload-artifact@v4'],
  ['artifact download before release', 'actions/download-artifact@v4'],
  ['permanent release creation', 'gh release create'],
];

const missing = requirements.filter(([, fragment]) => !workflow.includes(fragment));

if (missing.length > 0) {
  for (const [label, fragment] of missing) {
    console.error(`Missing ${label}: ${fragment}`);
  }
  process.exit(1);
}

console.log('Android demo workflow contract is valid.');
