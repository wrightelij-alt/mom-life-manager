// Names and order transcribed from MOM_LIFE_MANAGER_NAVIGATION_BLUEPRINT.md on main.
// Approval is not implementation or release approval.
export type BlueprintSection={id:string;title:string;pages:readonly string[]};
export const blueprintSections:BlueprintSection[]=[
 {id:'today',title:'Today',pages:['Today Dashboard','Tomorrow Dashboard','Daily Briefing']},
 {id:'planning',title:'Planning',pages:['Master Calendar','Task Manager','Projects','Goals','Habit Tracker','Routines']},
 {id:'family',title:'Family',pages:['Family Hub','Child Profiles','Husband Hub','Chores','Allowance and Rewards','Family Meetings','Family Traditions','Gift Planner','Family Activities']},
 {id:'faith',title:'Faith',pages:['Catholic Home Dashboard','Daily Mass Readings','Prayer Dashboard','Rosary Companion','Divine Mercy Chaplet','Liturgy of the Hours','Prayer Intentions','Spiritual Journal','Saints Library','Liturgical Calendar','Confession Planner','Adoration Planner','Catholic Family Activities','Homily Notes','Retreat Planner','Spiritual Goals']},
 {id:'kitchen',title:'Kitchen',pages:['Meal Dashboard','Weekly Meal Planner','Recipe Book','Recipe Ideas','Family Food Preferences','Grocery List','Online Grocery Ordering','Pantry Inventory','Fridge Inventory','Freezer Inventory','Meal Prep Planner','Meal Rotation','Food Budget','Holiday Meal Planner']},
 {id:'home',title:'Home',pages:['Home Dashboard','Cleaning Schedule','Room Cleaning','Laundry','Household Supplies','Home Maintenance','Home Repairs','Home Projects','Yard and Garden','Seasonal Home Prep','Decluttering']},
 {id:'wellness',title:'Wellness',pages:['Wellness Dashboard','Exercise Planner','Walking Tracker','Hydration Tracker','Nutrition Tracker','Energy and Mood Journal','Stress and Workload']},
 {id:'dpc',title:'DPC & Professional',pages:['DPC Dashboard','Practice Growth','Membership Analytics','Business Tasks','Marketing Planner','Social Media Planner','Community Outreach','Business Contacts','Practice Operations','Procedures Library','Compliance and Credentialing','Business Documents','Business Subscriptions','Business Ideas','Business Goals and KPIs','Business Learning','Professional Licenses','Work-Life Boundaries']},
 {id:'personal',title:'Personal, Travel & Holidays',pages:['Wish Lists','Travel Dashboard','Packing Lists','Family Vacation','Holiday Planner','Christmas Center','Easter and Lent','Personal Dashboard','Gratitude Journal','Reading Tracker','Hobbies','Bucket List','Date Night Planner','Marriage Goals','Personal Learning']},
 {id:'settings',title:'Settings & Automation',pages:['Rule-Based Automations','Settings','Navigation Customization']}
];
export type PageProgress='approved'|'in-progress'|'implemented'|'authenticated-tested'|'release-approved';
export type BlueprintPage={sectionId:string;name:string;status:PageProgress};
export const blueprintPages:BlueprintPage[]=blueprintSections.flatMap(section=>section.pages.map(name=>({sectionId:section.id,name,status:'approved' as const})));
export const blueprintPageCount=blueprintPages.length;
