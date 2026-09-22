# Start the app on Windows

Install Node.js with npm first. From PowerShell in this folder, run:

```powershell
.\start.ps1
```

The script installs dependencies on first use, and again when `package.json`
or `package-lock.json` is newer than the installed dependency marker. It then
starts Vite. Open the local URL printed in the terminal, and press Ctrl+C to stop.
It also works when invoked by its full path from another directory.

To use a different port or force dependency installation:

```powershell
.\start.ps1 -Port 5180 -Install
```

If your PowerShell execution policy blocks local scripts, you can allow this
single invocation without changing the machine's policy:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```
