export type ExistingGroceryItem = {
  title: string;
  listName?: string;
};

export type MealGroceryPlan = {
  items: string[];
  alreadyListed: string[];
};

export function planMealGroceryItems(
  ingredients: string,
  listName: string,
  existingItems: ExistingGroceryItem[],
): MealGroceryPlan {
  const seen = new Set<string>();
  const alreadyInList = new Set(
    existingItems
      .filter(item => (item.listName || 'Main') === listName)
      .map(item => item.title.trim().toLowerCase()),
  );
  const items: string[] = [];
  const alreadyListed: string[] = [];

  for (const raw of ingredients.split(/[,\n]/)) {
    const title = raw.trim();
    if (!title) continue;

    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    if (alreadyInList.has(key)) alreadyListed.push(title);
    else items.push(title);
  }

  return { items, alreadyListed };
}
