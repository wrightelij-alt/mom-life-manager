export type SectionId='today'|'planning'|'family'|'faith'|'kitchen'|'home'|'wellness'|'personal'|'settings'|'dpc';
export type PageLink={id:string;label:string;section:SectionId};
export const sections:{id:SectionId;label:string;mode:'home'|'dpc'}[]=[
 {id:'today',label:'Today',mode:'home'},{id:'planning',label:'Planning',mode:'home'},{id:'family',label:'Family',mode:'home'},
 {id:'faith',label:'Faith',mode:'home'},{id:'kitchen',label:'Kitchen',mode:'home'},{id:'home',label:'Home',mode:'home'},
 {id:'wellness',label:'Wellness',mode:'home'},{id:'personal',label:'Personal, Travel & Holidays',mode:'home'},
 {id:'settings',label:'Settings & Automation',mode:'home'},{id:'dpc',label:'DPC & Professional',mode:'dpc'}];
// Only implemented and routed pages appear. This is NOT a release approval list.
export const previewPages:PageLink[]=[
 {id:'today-dashboard',label:'Today Dashboard',section:'today'},{id:'tomorrow-dashboard',label:'Tomorrow Dashboard',section:'today'},{id:'daily-briefing',label:'Daily Briefing',section:'today'},
 {id:'master-calendar',label:'Master Calendar',section:'planning'},{id:'tasks',label:'Task Manager',section:'planning'},
 {id:'projects',label:'Projects',section:'planning'},{id:'goals',label:'Goals',section:'planning'},
 {id:'habits',label:'Habit Tracker',section:'planning'},{id:'routines',label:'Routines',section:'planning'},
 {id:'family-hub',label:'Family Hub',section:'family'},{id:'child-profiles',label:'Child Profiles',section:'family'},
 {id:'husband-hub',label:'Husband Hub',section:'family'},{id:'family-chores',label:'Chores',section:'family'},
 {id:'allowance-rewards',label:'Allowance and Rewards',section:'family'},{id:'family-meetings',label:'Family Meetings',section:'family'},
 {id:'family-traditions',label:'Family Traditions',section:'family'},{id:'gift-planner',label:'Gift Planner',section:'family'},
 {id:'family-activities',label:'Family Activities',section:'family'},
 {id:'spiritual-home',label:'Catholic Home',section:'faith'},{id:'prayer-dashboard',label:'Prayer Dashboard',section:'faith'},
 {id:'daily-mass-readings',label:'Daily Mass Readings',section:'faith'},{id:'liturgy-of-the-hours',label:'Liturgy of the Hours',section:'faith'},
 {id:'liturgical-calendar',label:'Liturgical Calendar',section:'faith'},
 {id:'rosary-companion',label:'Rosary Companion',section:'faith'},{id:'divine-mercy-chaplet',label:'Divine Mercy Chaplet',section:'faith'},
 {id:'prayer-intentions',label:'Prayer Intentions',section:'faith'},{id:'spiritual-journal',label:'Spiritual Journal',section:'faith'},
 {id:'confession-planner',label:'Confession Planner',section:'faith'},{id:'adoration-planner',label:'Adoration Planner',section:'faith'},
 {id:'catholic-family-activities',label:'Catholic Family Activities',section:'faith'},{id:'homily-notes',label:'Homily Notes',section:'faith'},
 {id:'retreat-planner',label:'Retreat Planner',section:'faith'},{id:'spiritual-goals',label:'Spiritual Goals',section:'faith'},
 {id:'saints-library',label:'Saints Library',section:'faith'},
 {id:'meal-planner',label:'Weekly Meal Planner',section:'kitchen'},
 {id:'household-chores',label:'Household Chores',section:'home'},{id:'exercise-planner',label:'Exercise Planner',section:'wellness'}];
