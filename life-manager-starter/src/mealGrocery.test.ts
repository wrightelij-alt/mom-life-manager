import { describe, expect, it } from 'vitest';
import { planMealGroceryItems } from './mealGrocery';

describe('meal ingredient grocery planning', () => {
  it('trims, splits and deduplicates ingredients case-insensitively', () => {
    expect(planMealGroceryItems(' spinach, garlic\nSPINACH, , olive oil ', 'Main', []))
      .toEqual({ items: ['spinach', 'garlic', 'olive oil'], alreadyListed: [] });
  });

  it('excludes items already in the selected list but not in other lists', () => {
    expect(planMealGroceryItems('milk, apples', 'Main', [
      { title: 'Milk', listName: 'Main' },
      { title: 'Apples', listName: 'Weekend' },
    ])).toEqual({ items: ['apples'], alreadyListed: ['milk'] });
  });

  it('treats a legacy grocery item without a list name as Main', () => {
    expect(planMealGroceryItems('bread', 'Main', [{ title: 'Bread' }]))
      .toEqual({ items: [], alreadyListed: ['bread'] });
  });
});
