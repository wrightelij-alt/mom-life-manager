# Personal planning redesign, development branch

## Today dashboard
- **Central feature:** interactive focus pathway, with due today, high priority and completed lanes.
- **Supporting structure:** a softer day stream for meals, home, movement and privacy-preserving prayer counts.
- **Function:** owner-scoped task completion/reopening directly on Today, persisted through the records repository.
- **Constraints:** no invented external calendar, weather, Mass readings or reminders; no private prayer text shown.
- **Verification:** component tests for lane classification and server-rendered controls; CI build and existing browser smoke. Authenticated end-to-end acceptance still required.

## Other early pages to revisit
- Tasks: central priority/recurrence pathway, preserve subtasks and transaction semantics.
- Notes: focused notebook with search and selected-page editor.
- Events: chronological agenda and date navigation.

Do not infer approval of a complete Personal/Travel/Holidays page list from these early modules. The broader section taxonomy must be checked against approved requirements before claiming full coverage.
