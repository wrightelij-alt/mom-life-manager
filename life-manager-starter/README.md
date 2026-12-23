# Life Manager starter

This is a **working local prototype**, not a production-ready personal-data application. It demonstrates modular page selection, workspace switching, reusable CRUD forms, search, and JSON backup. It uses browser localStorage; there is no login, cloud synchronization, or real Firebase connection yet. Do not enter private medical, financial, patient, or hospital data.

## Run
1. Install Node.js 20+.
2. Open this folder in VS Code.
3. `npm install`
4. `npm run dev`
5. `npm run build` to verify production compilation.

## Firebase later
Create a Firebase Spark project, enable Authentication and Firestore, and replace the localStorage repository with an authenticated Firestore adapter. Apply and test `firestore.rules` before writing personal data. The included Hosting configuration deploys `dist` as a single-page app. Install Firebase CLI, log in, initialize Hosting for the project, and deploy only after security and authentication are implemented.

## Architecture
- `src/catalog.ts`: module registry; expand from approved selections.
- `src/storage.ts`: prototype persistence adapter; replace before production.
- `src/main.tsx`: example modular app shell, page chooser, generic records.
- `firestore.rules`: initial owner-only data access concept; must be tested.

## Next work
1. Import actual Google Form selections without guessing.
2. Add Firebase Auth and Firestore with tested security rules.
3. Split UI into components and modules.
4. Build specialized feature workflows (calendar, recipes, groceries, etc.).
5. Add automated tests, accessibility checks, backups, and real-device QA.

No AI integration, no paid service dependency, no clinical record storage.
