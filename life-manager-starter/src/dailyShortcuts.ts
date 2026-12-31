// Navigation only: every shortcut opens an existing page and never creates duplicate records.
export const dailyShortcutGroups=[
 {title:'Start the morning',description:'See what matters before the day gets busy.',items:[
  {label:'See my daily briefing',route:'daily-briefing'},
  {label:'Check the family calendar',route:'master-calendar'},
  {label:'See what needs doing',route:'tasks'},
  {label:'Take a moment for prayer',route:'faith-prayer-dashboard'}]},
 {title:'Keep the household moving',description:'The everyday things that need quick access.',items:[
  {label:'Plan meals for the week',route:'weekly-meal-planner'},
  {label:'Check the grocery list',route:'grocery-list'},
  {label:'Manage family chores',route:'household-chores'},
  {label:'Keep up with cleaning',route:'home-cleaning-schedule'},
  {label:'Check family activities',route:'family-family-activities'}]},
 {title:'Care for everyone, including yourself',description:'Family connections, health, and a little breathing room.',items:[
  {label:'Check family plans',route:'family-family-hub'},
  {label:'Plan a family conversation',route:'family-family-meetings'},
  {label:'Make time to move',route:'exercise-planner'},
  {label:'Take care of my wellness',route:'wellness-dashboard'}]},
 {title:'Wind down and prepare',description:'Wrap up today and make tomorrow easier.',items:[
  {label:'Look ahead to tomorrow',route:'tomorrow-dashboard'},
  {label:'Reset a routine',route:'planning-routines'},
  {label:'Reflect or journal',route:'faith-spiritual-journal'},
  {label:'Enjoy my reading shelf',route:'personal-reading-tracker'}]}
] as const;
