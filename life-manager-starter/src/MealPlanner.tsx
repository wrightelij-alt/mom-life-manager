import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { db } from './firebase';
import { createRecordsRepository, type StoredRecord } from './recordsRepository';
import { mealSlots, validateMeal, weekDates, isFriday, type MealSlot } from './mealPlan';
import { planMealGroceryItems } from './mealGrocery';

function today(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function isMeal(record: StoredRecord): boolean {
  return record.moduleId === 'meals' &&
    record.workspaceId === 'personal' &&
    !!record.values &&
    typeof record.values.title === 'string';
}

function isGrocery(record: StoredRecord): boolean {
  return record.moduleId === 'groceries' &&
    record.workspaceId === 'personal' &&
    !!record.values &&
    typeof record.values.title === 'string';
}

export function MealPlanner({ user }: { user: User }) {
  const [start, setStart] = useState(today);
  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState<MealSlot>('dinner');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [items, setItems] = useState<StoredRecord[]>([]);
  const [groceryItems, setGroceryItems] = useState<StoredRecord[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [reviewingMeal, setReviewingMeal] = useState<string | null>(null);
  const [listName, setListName] = useState('Main');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const repo = db ? createRecordsRepository(db, user.uid) : null;

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    if (!db) {
      setError('Database is not configured.');
      setLoading(false);
      return;
    }
    try {
      const rows = await createRecordsRepository(db, user.uid).list();
      setItems(rows.filter(isMeal));
      setGroceryItems(rows.filter(isGrocery));
    } catch {
      setError('Could not load meal plans and grocery lists. Check connection and permissions.');
    } finally {
      setLoading(false);
    }
  }, [user.uid]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const validation = validateMeal(date, slot, title);
  const dates = weekDates(start);
  const selectedMeal = items.find(item => item.id === reviewingMeal);
  const groceryLists = [...new Set(['Main', ...groceryItems.map(item => item.values.listName || 'Main')])];
  const plan = planMealGroceryItems(
    typeof selectedMeal?.values.ingredients === 'string' ? selectedMeal.values.ingredients : '',
    listName.trim(),
    groceryItems.map(item => ({
      title: item.values.title,
      listName: item.values.listName,
    })),
  );

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!repo || busy || validation) return;
    setBusy(true);
    setError('');
    setNotice('');
    const values = {
      title: title.trim(),
      dueDate: date,
      slot,
      details: notes.trim(),
      ingredients: ingredients.trim(),
    };
    try {
      if (editing) await repo.update(editing, values);
      else await repo.create({ moduleId: 'meals', workspaceId: 'personal', values });
      setTitle('');
      setNotes('');
      setIngredients('');
      setEditing(null);
      setReviewingMeal(null);
      await reload();
    } catch {
      setError('Meal was not saved. Your form is preserved.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: StoredRecord) {
    if (!repo || busy || !window.confirm(`Delete meal "${item.values.title}"?`)) return;
    setBusy(true);
    setError('');
    try {
      await repo.remove(item.id);
      if (reviewingMeal === item.id) setReviewingMeal(null);
      await reload();
    } catch {
      setError('Delete failed. Please retry.');
    } finally {
      setBusy(false);
    }
  }

  function edit(item: StoredRecord) {
    setEditing(item.id);
    setDate(item.values.dueDate);
    setSlot(item.values.slot as MealSlot);
    setTitle(item.values.title);
    setNotes(item.values.details || '');
    setIngredients(item.values.ingredients || '');
    setReviewingMeal(null);
  }

  async function addIngredientsToList() {
    if (!repo || busy || !selectedMeal || !listName.trim()) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const currentRows = await repo.list();
      const currentGroceries = currentRows.filter(isGrocery);
      const ingredientsValue = typeof selectedMeal.values.ingredients === 'string'
        ? selectedMeal.values.ingredients
        : '';
      const reviewedPlan = planMealGroceryItems(
        ingredientsValue,
        listName.trim(),
        currentGroceries.map(item => ({
          title: item.values.title,
          listName: item.values.listName,
        })),
      );
      setGroceryItems(currentGroceries);
      if (reviewedPlan.items.length === 0) {
        setNotice(
          reviewedPlan.alreadyListed.length > 0
            ? 'All of these ingredients are already on this grocery list.'
            : 'Add ingredients to this meal before creating grocery items.',
        );
        return;
      }

      for (const ingredient of reviewedPlan.items) {
        await repo.create({
          moduleId: 'groceries',
          workspaceId: 'personal',
          values: {
            title: ingredient,
            quantity: '1',
            category: 'other',
            listName: listName.trim(),
            checked: 'false',
          },
        });
      }

      setNotice(
        `Added ${reviewedPlan.items.length} item${reviewedPlan.items.length === 1 ? '' : 's'} to "${listName.trim()}".`,
      );
      setReviewingMeal(null);
      await reload();
    } catch {
      await reload();
      setError('Some grocery items may already have been added. Review the list before retrying.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Weekly meal planner</h2>
      <p className="warning">Pre-release personal meal planner. No grocery order is placed. Do not enter sensitive information.</p>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}

      <label>Week starting
        <input type="date" value={start} onChange={event => setStart(event.target.value || today())} />
      </label>
      <div className="dashboard-grid">
        {dates.map(day => (
          <article className="dashboard-card" key={day}>
            <h3>{day}{isFriday(day) ? ' · Friday' : ''}</h3>
            {mealSlots.map(meal => (
              <div key={meal}>
                <strong>{meal}</strong>
                <ul>
                  {items.filter(item => item.values.dueDate === day && item.values.slot === meal).map(item => (
                    <li key={item.id}>
                      {item.values.title}
                      <button type="button" disabled={busy} onClick={() => edit(item)}>Edit</button>
                      <button type="button" disabled={busy} onClick={() => void remove(item)}>Delete</button>
                      {!!item.values.ingredients?.trim() && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setReviewingMeal(item.id);
                            setListName('Main');
                            setNotice('');
                          }}
                        >
                          Review grocery items
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </article>
        ))}
      </div>

      {selectedMeal && (
        <section className="panel" aria-labelledby="grocery-review-heading">
          <h3 id="grocery-review-heading">Review ingredients for {selectedMeal.values.title}</h3>
          <label>Grocery list
            <input
              list="meal-grocery-list-names"
              maxLength={80}
              value={listName}
              onChange={event => setListName(event.target.value)}
            />
          </label>
          <datalist id="meal-grocery-list-names">
            {groceryLists.map(name => <option key={name} value={name} />)}
          </datalist>
          {plan.items.length > 0 ? (
            <>
              <p>These items will be added with quantity 1 and category “other”:</p>
              <ul>{plan.items.map((ingredient, index) => <li key={`${ingredient}-${index}`}>{ingredient}</li>)}</ul>
            </>
          ) : <p>No new items to add for this grocery list.</p>}
          {plan.alreadyListed.length > 0 && (
            <p role="status">Already on this list: {plan.alreadyListed.join(', ')}.</p>
          )}
          <button
            type="button"
            className="primary"
            disabled={busy || !listName.trim() || plan.items.length === 0}
            onClick={() => void addIngredientsToList()}
          >
            {busy ? 'Adding...' : `Add ${plan.items.length} reviewed item${plan.items.length === 1 ? '' : 's'}`}
          </button>
          <button type="button" disabled={busy} onClick={() => setReviewingMeal(null)}>Cancel</button>
        </section>
      )}

      <form className="panel" onSubmit={event => void save(event)}>
        <h3>{editing ? 'Edit meal' : 'Plan a meal'}</h3>
        <label>Date
          <input type="date" value={date} onChange={event => setDate(event.target.value)} />
        </label>
        <label>Meal
          <select value={slot} onChange={event => setSlot(event.target.value as MealSlot)}>
            {mealSlots.map(meal => <option key={meal} value={meal}>{meal}</option>)}
          </select>
        </label>
        <label>Meal name
          <input required maxLength={160} value={title} onChange={event => setTitle(event.target.value)} />
        </label>
        <label>Preparation notes
          <input value={notes} onChange={event => setNotes(event.target.value)} />
        </label>
        <label>Ingredients, separated by commas or new lines
          <textarea
            value={ingredients}
            onChange={event => setIngredients(event.target.value)}
            rows={3}
          />
        </label>
        <button type="submit" className="primary" disabled={busy || !!validation}>
          {busy ? 'Saving...' : editing ? 'Save meal' : 'Add meal'}
        </button>
        {editing && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setEditing(null);
              setTitle('');
              setNotes('');
              setIngredients('');
            }}
          >
            Cancel edit
          </button>
        )}
      </form>
      {loading && <p role="status">Loading meals...</p>}
      <p>Friday is labeled for meal-planning convenience. Meatless meals are not automatically assumed or enforced.</p>
    </section>
  );
}
