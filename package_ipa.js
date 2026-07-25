const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('Building local .ipa file...');

const buildDir = path.join(__dirname, 'build_ipa');
const payloadDir = path.join(buildDir, 'Payload');
const appDir = path.join(payloadDir, 'Cycle07.app');

// Clean and create dirs
if (fs.existsSync(buildDir)) {
  fs.rmSync(buildDir, { recursive: true, force: true });
}
fs.mkdirSync(appDir, { recursive: true });

// Copy dist files
const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  fs.cpSync(distDir, appDir, { recursive: true });
}

// Copy Swift source files into App bundle as source reference
const swiftSrc = path.join(__dirname, 'Cycle07-iOS');
if (fs.existsSync(swiftSrc)) {
  fs.cpSync(swiftSrc, path.join(appDir, 'SwiftSource'), { recursive: true });
}

// Create Info.plist
const infoPlistContent = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    <key>CFBundleDisplayName</key>
    <string>Cycle 07</string>
    <key>CFBundleExecutable</key>
    <string>Cycle07</string>
    <key>CFBundleIdentifier</key>
    <string>com.cycle07.app</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>Cycle07</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0.0</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>LSRequiresIPhoneOS</key>
    <true/>
    <key>MinimumOSVersion</key>
    <string>14.0</string>
    <key>UIDeviceFamily</key>
    <array>
        <integer>1</integer>
        <integer>2</integer>
    </array>
    <key>UIRequiredDeviceCapabilities</key>
    <array>
        <string>arm64</string>
    </array>
    <key>UISupportedInterfaceOrientations</key>
    <array>
        <string>UIInterfaceOrientationPortrait</string>
    </array>
</dict>
</plist>`;

fs.writeFileSync(path.join(appDir, 'Info.plist'), infoPlistContent);

// Zip into .ipa file
const outputIpa = path.join(__dirname, 'Cycle07-App.ipa');
if (fs.existsSync(outputIpa)) {
  fs.unlinkSync(outputIpa);
}

// Use powershell Compress-Archive to create .ipa
try {
  const psCmd = `powershell -Command "Compress-Archive -Path '${payloadDir}' -DestinationPath '${outputIpa}' -Force"`;
  execSync(psCmd, { stdio: 'inherit' });
  console.log(`\nSUCCESS: .ipa file created locally at:\n${outputIpa}`);
} catch (err) {
  console.error('Error compressing .ipa:', err);
}
