# Mom Life Manager: All 102 Approved Pages Organized

This is the permanent proposed navigation blueprint derived from Mom's exact Want selections in `Complete Survey Feature Ledger (Excel).xlsx`. It supersedes the earlier 8-section/24-page proposal. The 102 selections correspond to 102 distinct approved page names; some may ultimately be implemented as tabs or integrated views rather than standalone screens.

## Complete navigation overview

| # | Section | Approved pages |
|---|---|---:|
| 1 | Today | 3 |
| 2 | Planning | 6 |
| 3 | Family | 9 |
| 4 | Faith | 16 |
| 5 | Kitchen | 14 |
| 6 | Home | 11 |
| 7 | Wellness | 7 |
| 8 | DPC & Professional | 18 |
| 9 | Personal, Travel & Holidays | 15 |
| 10 | Settings & Automation | 3 |
| | **TOTAL** | **102** |

## 1. Today (3)
1. Today Dashboard
2. Tomorrow Dashboard
3. Daily Briefing

Purpose: Give Mom an immediate overview of what needs attention today and tomorrow.

## 2. Planning (6)
1. Master Calendar
2. Task Manager
3. Projects
4. Goals
5. Habit Tracker
6. Routines

**Important:** Master Calendar should integrate Google Calendar into existing planning views, consistent with Mom's request not to maintain a separate calendar page. Do not claim synchronization until a real integration is tested.

## 3. Family (9)
1. Family Hub
2. Child Profiles
3. Husband Hub
4. Chores
5. Allowance and Rewards
6. Family Meetings
7. Family Traditions
8. Gift Planner
9. Family Activities

This section is for Mom's private organization of family life, not shared family accounts.

## 4. Faith (16)
1. Catholic Home Dashboard
2. Daily Mass Readings
3. Prayer Dashboard
4. Rosary Companion
5. Divine Mercy Chaplet
6. Liturgy of the Hours
7. Prayer Intentions
8. Spiritual Journal
9. Saints Library
10. Liturgical Calendar
11. Confession Planner
12. Adoration Planner
13. Catholic Family Activities
14. Homily Notes
15. Retreat Planner
16. Spiritual Goals

Suggested subcategories: Daily Prayer, Catholic Resources, Spiritual Planning, Family Faith. Use verified sources and permissions for external readings.

## 5. Kitchen (14)
1. Meal Dashboard
2. Weekly Meal Planner
3. Recipe Book
4. Recipe Ideas
5. Family Food Preferences
6. Grocery List
7. Online Grocery Ordering
8. Pantry Inventory
9. Fridge Inventory
10. Freezer Inventory
11. Meal Prep Planner
12. Meal Rotation
13. Food Budget
14. Holiday Meal Planner

Suggested subcategories:
- **Meals:** Meal Dashboard, Weekly Meal Planner, Meal Prep Planner, Meal Rotation
- **Recipes:** Recipe Book, Recipe Ideas, Family Food Preferences
- **Shopping:** Grocery List, Online Grocery Ordering
- **Inventory:** Pantry Inventory, Fridge Inventory, Freezer Inventory
- **Planning:** Food Budget, Holiday Meal Planner

Online Grocery Ordering was approved for **cart preparation**, not necessarily direct retailer checkout.

## 6. Home (11)
1. Home Dashboard
2. Cleaning Schedule
3. Room Cleaning
4. Laundry
5. Household Supplies
6. Home Maintenance
7. Home Repairs
8. Home Projects
9. Yard and Garden
10. Seasonal Home Prep
11. Decluttering

Suggested subcategories: Cleaning & Chores, Maintenance & Repairs, Projects & Organization, Seasonal & Outdoor.

## 7. Wellness (7)
1. Wellness Dashboard
2. Exercise Planner
3. Walking Tracker
4. Hydration Tracker
5. Nutrition Tracker
6. Energy and Mood Journal
7. Stress and Workload

Focus on personal wellness tracking without introducing unapproved medical features.

## 8. DPC & Professional (18)
1. DPC Dashboard
2. Practice Growth
3. Membership Analytics
4. Business Tasks
5. Marketing Planner
6. Social Media Planner
7. Community Outreach
8. Business Contacts
9. Practice Operations
10. Procedures Library
11. Compliance and Credentialing
12. Business Documents
13. Business Subscriptions
14. Business Ideas
15. Business Goals and KPIs
16. Business Learning
17. Professional Licenses
18. Work-Life Boundaries

Suggested subcategories:
- **Overview:** DPC Dashboard, Practice Growth, Membership Analytics
- **Operations:** Business Tasks, Practice Operations, Procedures Library, Compliance and Credentialing
- **Marketing:** Marketing Planner, Social Media Planner, Community Outreach
- **Administration:** Business Contacts, Business Documents, Business Subscriptions
- **Strategy:** Business Ideas, Business Goals and KPIs
- **Professional:** Business Learning, Professional Licenses, Work-Life Boundaries

**Development restriction:** DPC remains behind personal features. No patient-identifiable or confidential clinical information.

## 9. Personal, Travel & Holidays (15)
1. Wish Lists
2. Travel Dashboard
3. Packing Lists
4. Family Vacation
5. Holiday Planner
6. Christmas Center
7. Easter and Lent
8. Personal Dashboard
9. Gratitude Journal
10. Reading Tracker
11. Hobbies
12. Bucket List
13. Date Night Planner
14. Marriage Goals
15. Personal Learning

Suggested subcategories: Personal Growth, Relationships, Travel, Holidays & Celebrations.

## 10. Settings & Automation (3)
1. Rule-Based Automations
2. Settings
3. Navigation Customization

Navigation Customization includes the approved ability to reorder pages and manage favorites.

## Navigation behavior

1. The floating navigation opens the 10 main sections, not 102 individual buttons.
2. Selecting a section opens its page directory.
3. Pages are grouped into smaller subcategories.
4. Favorites provide quick access to frequently used pages.
5. Every approved, implemented page receives a permanent navigation location.
6. Unfinished pages remain hidden from production navigation.
7. Keep the survey ledger authoritative for exact feature requirements, not merely page titles.

### Example: Kitchen

```text
KITCHEN
├── Meals
│   ├── Meal Dashboard
│   ├── Weekly Meal Planner
│   ├── Meal Prep Planner
│   └── Meal Rotation
├── Recipes
│   ├── Recipe Book
│   ├── Recipe Ideas
│   └── Family Food Preferences
├── Shopping
│   ├── Grocery List
│   └── Online Grocery Ordering
├── Inventory
│   ├── Pantry Inventory
│   ├── Fridge Inventory
│   └── Freezer Inventory
└── Planning
    ├── Food Budget
    └── Holiday Meal Planner
```

## Implementation and release rules

- **Survey approval does not mean implementation is complete.** For example, the current Recipe Book work includes saving ingredients and instructions, but the survey also requests URL import, servings, and ratings. These additional requirements still need implementation and verification.
- Similarly, Catholic Home's current development version does not yet satisfy every approved dashboard requirement.
- Track each page as: **Approved → Implementation in progress → Functionally implemented → Authenticated and persistence-tested → Release-approved**.
- Exact CSV decisions override inferred approvals. Preserve duplicate occurrences and exact feature text. Do not split feature responses blindly on commas.
- `Maybe`, `Not sure`, and blank selections require clarification. `No` means excluded.
- Do not add family sharing, paid services, or unapproved functionality. Preserve owner-only Firebase rules.
- No patient/confidential data; no production deployment without release approval.
- Record commit, tests, UI reachability, persistence, mobile/auth/rules checks, and manual acceptance before marking a page complete.

## Next development milestone

Create the central page registry and expandable navigation for these 10 sections, then systematically complete each approved page against its exact survey requirements. The registry should distinguish approval, implementation, testing, navigation visibility, and release status.

**Source of truth:** `Complete Survey Feature Ledger (Excel).xlsx` (user-supplied survey mapping); `life-manager-starter/SURVEY_IMPLEMENTATION_PLAN.md` for project constraints. This blueprint is an organization plan, not proof that 102 pages are implemented or released.
