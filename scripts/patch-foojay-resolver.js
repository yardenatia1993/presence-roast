const fs = require('fs');
const path = require('path');

const settingsPath = path.join(
  __dirname,
  '..',
  'node_modules',
  '@react-native',
  'gradle-plugin',
  'settings.gradle.kts',
);

const oldLine = 'id("org.gradle.toolchains.foojay-resolver-convention").version("0.5.0")';
const newLine = 'id("org.gradle.toolchains.foojay-resolver-convention").version("1.0.0")';

if (!fs.existsSync(settingsPath)) {
  console.log('[postinstall] React Native Gradle plugin settings file not found; skipping foojay patch.');
  process.exit(0);
}

const contents = fs.readFileSync(settingsPath, 'utf8');

if (contents.includes(newLine)) {
  console.log('[postinstall] foojay resolver already patched to 1.0.0.');
  process.exit(0);
}

if (!contents.includes(oldLine)) {
  console.log('[postinstall] foojay resolver 0.5.0 line not found; no patch applied.');
  process.exit(0);
}

fs.writeFileSync(settingsPath, contents.replace(oldLine, newLine));
console.log('[postinstall] patched foojay resolver from 0.5.0 to 1.0.0.');
