# Wellness section: movement arc

The currently implemented Wellness page is Exercise & Movement. The centerpiece is an interactive, date-ordered movement arc with activity nodes, a selected activity spotlight, and a factual summary of planned minutes. This is a planning visualization, not a medical target or activity tracker. The form remains secondary and focused by the Edit action. Filter Ahead/Earlier/All uses dates; the current date is passed explicitly for testability. Existing owner-scoped Firestore create/edit/delete is preserved.

Acceptance: unit render for date filters and minutes, TypeScript/Vite build, phone/desktop browser smoke, authenticated create/edit/delete/persistence/account-isolation, keyboard and theme review before release. No health advice, device data, streak incentives, merge or deployment.
