export type Module = {id:string;name:string;group:string;description:string;fields:string[]};
export const catalog:Module[] = [
 {id:'tasks',name:'Tasks',group:'Planning',description:'Track things to do and when they are due.',fields:['title','details','dueDate','priority']},
 {id:'notes',name:'Notes',group:'Personal',description:'Save information and ideas.',fields:['title','details']},
 {id:'groceries',name:'Groceries',group:'Kitchen',description:'Organize shopping items.',fields:['title','quantity','details']},
 {id:'recipes',name:'Recipes',group:'Kitchen',description:'Keep family recipes together.',fields:['title','ingredients','instructions']},
 {id:'events',name:'Events',group:'Planning',description:'Record appointments and events.',fields:['title','dueDate','details']},
 {id:'prayers',name:'Prayer intentions',group:'Faith',description:'Keep optional intentions and reflections.',fields:['title','details']},
 {id:'household',name:'Household',group:'Home',description:'Manage home responsibilities.',fields:['title','details','dueDate']},
 {id:'business',name:'DPC administration',group:'DPC',description:'Nonclinical administrative tasks only.',fields:['title','details','dueDate']},
 {id:'hospital',name:'Hospital administration',group:'Hospital',description:'Nonconfidential work planning only.',fields:['title','details','dueDate']}
];
export const workspaces=['personal','family','dpc','hospital'] as const;
