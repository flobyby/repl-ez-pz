# Start the app on Windows or WSL

Use Node.js with npm installed in the environment where you run the app.
Run the commands below from the repository root.

## Windows (PowerShell)

Check that Windows Node.js and npm are available:

```powershell
node --version
npm.cmd --version
```

Start with the Windows launcher:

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

## WSL (Linux shell)

Keep your WSL checkout in the Linux filesystem, for example under
`~/dev/repl-ez-pz`. Use Node.js and npm installed inside WSL. Check their paths
and versions; they should resolve to Linux installations, not Windows executables
under `/mnt/c/`:

```sh
command -v node npm
node --version
npm --version
```

Install the locked dependencies on first use, then start Vite:

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

For subsequent starts, only the `npm run dev` command is needed. To request a
different port:

```sh
npm run dev -- --host 127.0.0.1 --port 5180
```

Open the local URL printed by Vite in your Windows browser. If localhost is
unreachable, check your WSL localhost forwarding configuration. Click **Play**
to allow browser audio. Press Ctrl+C in the WSL terminal to stop the server.

## Switching environments and checking changes

Keep separate Windows and WSL checkouts and dependency installations. Do not
share `node_modules`: dependencies can contain operating-system-specific binaries.
If you move an existing checkout between environments, run `npm ci` in the target
environment to replace its dependencies using `package-lock.json`.

The tracked project instructions (`AGENTS.md`) apply to both environments.
Project memory (`repl-ez-pz-vault/`) stays local to each checkout. Local Node installations,
editor settings, and user-level agent configuration are environment-specific.

Use the same validation scripts in either environment (use `npm.cmd` in
PowerShell if its execution policy blocks `npm.ps1`):

```sh
npm test
npm run check
npm run lint
npm run build
```
