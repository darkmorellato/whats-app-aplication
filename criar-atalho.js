const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const projectDir = __dirname;
const electronExe = path.join(projectDir, 'node_modules', 'electron', 'dist', 'electron.exe');

// Usa a pasta Desktop real do Windows (funciona com OneDrive também)
const desktop = execSync('powershell -Command "[Environment]::GetFolderPath(\'Desktop\')"')
  .toString()
  .trim();

const shortcutPath = path.join(desktop, 'Miplace WA.lnk');

const iconPath = path.join(projectDir, 'icon.ico');

const ps1 = path.join(os.tmpdir(), '_miplace_atalho.ps1');
fs.writeFileSync(ps1, `
$WshShell = New-Object -comObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut("${shortcutPath.replace(/\\/g, '\\\\')}")
$Shortcut.TargetPath = "${electronExe.replace(/\\/g, '\\\\')}"
$Shortcut.Arguments = "."
$Shortcut.WorkingDirectory = "${projectDir.replace(/\\/g, '\\\\')}"
$Shortcut.IconLocation = "${iconPath.replace(/\\/g, '\\\\')},0"
$Shortcut.Description = "Miplace WhatsApp Manager"
$Shortcut.Save()
`);

execSync(`powershell -ExecutionPolicy Bypass -File "${ps1}"`);
fs.unlinkSync(ps1);

console.log(`Atalho criado em: ${shortcutPath}`);
