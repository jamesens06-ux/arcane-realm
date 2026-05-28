const fs = require('fs');
const path = require('path');

// Bump version
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const [major, minor, patch] = pkg.version.split('.').map(Number);
pkg.version = `${major}.${minor}.${patch + 1}`;
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
console.log(`Version bumped to ${pkg.version}`);

// Clean old release files (keep win-unpacked folder, delete old .exe and .blockmap)
const releaseDir = path.join(__dirname, '..', 'release');
if (fs.existsSync(releaseDir)) {
  for (const file of fs.readdirSync(releaseDir)) {
    if (file.endsWith('.exe') || file.endsWith('.blockmap') || file.endsWith('.yml') || file.endsWith('.yaml') || file.endsWith('.7z')) {
      fs.rmSync(path.join(releaseDir, file), { force: true });
    }
  }
  console.log('Old release files cleaned.');
}
