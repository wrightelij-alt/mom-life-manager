# Local preview in VS Code (no deployment)

The app uses React + Vite. **Do not use the VS Code Live Server extension** to serve the project root; it can return 404 or fail to process TypeScript/React modules.

## Windows instructions
1. In VS Code open the repository and terminal.
2. From the repository root, preserve any local changes before updating (`git status`); then run `git pull origin main` only if safe.
3. `cd life-manager-starter` (or open that folder directly).
4. `npm ci` (uses the committed lockfile).
5. `npm run dev`.
6. Open the exact Local URL printed by Vite, usually `http://<scrubbed-url-domain>/%60. If that port is occupied, Vite may choose another port.
7. For a production-build check, use `npm run build` and then `npm run preview` (again open the exact printed URL).

## If 404 appears
- Verify the terminal still shows Vite running.
- Check that `index.html` and `package.json` are in the current `life-manager-starter` directory.
- Do not browse to a file path, GitHub Actions URL, Firebase Hosting URL or Live Server port.
- Confirm `npm run dev` started successfully; fix terminal errors first.
- If an old server occupies the port, stop it and use the new URL printed by Vite.
- If the page loads but shows `Setup incomplete`, this is a separate Firebase configuration/auth issue, not a 404.

## Security
- Keep `.env.local` local and ignored by Git; never share its contents or passwords.
- Use dummy data only; modules remain pre-release and hidden until tested.
- No hosting deployment is required for local preview.
