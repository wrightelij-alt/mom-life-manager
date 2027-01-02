import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { mealSlots, validateMeal, type MealSlot } from "./mealPlan";
import { planMealGroceryItems } from "./mealGrocery";
import { MealWeekPath } from "./KitchenCenters";
import { More } from "./calm";
const today = () => {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
const isMeal = (r: StoredRecord) =>
  r.moduleId === "meals" &&
  r.workspaceId === "personal" &&
  typeof r.values?.title === "string";
const isGrocery = (r: StoredRecord) =>
  r.moduleId === "groceries" &&
  r.workspaceId === "personal" &&
  typeof r.values?.title === "string";
export function MealPlanner({ user }: { user: User }) {
  const [start, setStart] = useState(today),
    [date, setDate] = useState(today),
    [slot, setSlot] = useState<MealSlot>("dinner"),
    [title, setTitle] = useState(""),
    [notes, setNotes] = useState(""),
    [ingredients, setIngredients] = useState("");
  const [items, setItems] = useState<StoredRecord[]>([]),
    [groceryItems, setGroceryItems] = useState<StoredRecord[]>([]),
    [editing, setEditing] = useState<string | null>(null),
    [reviewingMeal, setReviewingMeal] = useState<string | null>(null),
    [listName, setListName] = useState("Main"),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const editor = useRef<HTMLInputElement>(null);
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    if (!db) {
      setError("Database is not configured.");
      setLoading(false);
      return;
    }
    try {
      const rows = await createRecordsRepository(db, user.uid).list();
      setItems(rows.filter(isMeal));
      setGroceryItems(rows.filter(isGrocery));
    } catch {
      setError(
        "Could not load meal plans and grocery lists. Check connection and permissions.",
      );
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const selectedMeal = items.find((r) => r.id === reviewingMeal);
  const groceryLists = [
    ...new Set([
      "Main",
      ...groceryItems.map((r) => r.values.listName || "Main"),
    ]),
  ];
  const plan = planMealGroceryItems(
    typeof selectedMeal?.values.ingredients === "string"
      ? selectedMeal.values.ingredients
      : "",
    listName.trim(),
    groceryItems.map((r) => ({
      title: r.values.title,
      listName: r.values.listName,
    })),
  );
  const focus = () =>
    requestAnimationFrame(() => {
      editor.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      editor.current?.focus();
    });
  const clear = () => {
    setEditing(null);
    setTitle("");
    setNotes("");
    setIngredients("");
  };
  const begin = (day: string, meal: MealSlot) => {
    clear();
    setDate(day);
    setSlot(meal);
    focus();
  };
  const edit = (r: StoredRecord) => {
    setEditing(r.id);
    setDate(r.values.dueDate);
    setSlot(r.values.slot as MealSlot);
    setTitle(r.values.title);
    setNotes(r.values.details || "");
    setIngredients(r.values.ingredients || "");
    setReviewingMeal(null);
    focus();
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || validateMeal(date, slot, title)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const values = {
        title: title.trim(),
        dueDate: date,
        slot,
        details: notes.trim(),
        ingredients: ingredients.trim(),
      };
      if (editing) await repo.update(editing, values);
      else
        await repo.create({
          moduleId: "meals",
          workspaceId: "personal",
          values,
        });
      clear();
      setReviewingMeal(null);
      await reload();
    } catch {
      setError("Meal was not saved. Your form is preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(r: StoredRecord) {
    if (!repo || busy || !window.confirm(`Delete meal "${r.values.title}"?`))
      return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(r.id);
      if (reviewingMeal === r.id) setReviewingMeal(null);
      if (editing === r.id) clear();
      await reload();
    } catch {
      setError("Delete failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  async function addIngredientsToList() {
    if (!repo || busy || !selectedMeal || !listName.trim()) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const rows = await repo.list();
      const groceries = rows.filter(isGrocery);
      const reviewed = planMealGroceryItems(
        typeof selectedMeal.values.ingredients === "string"
          ? selectedMeal.values.ingredients
          : "",
        listName.trim(),
        groceries.map((r) => ({
          title: r.values.title,
          listName: r.values.listName,
        })),
      );
      setGroceryItems(groceries);
      if (!reviewed.items.length) {
        setNotice(
          reviewed.alreadyListed.length
            ? "All of these ingredients are already on this grocery list."
            : "Add ingredients to this meal before creating grocery items.",
        );
        return;
      }
      for (const ingredient of reviewed.items)
        await repo.create({
          moduleId: "groceries",
          workspaceId: "personal",
          values: {
            title: ingredient,
            quantity: "1",
            category: "other",
            listName: listName.trim(),
            checked: "false",
          },
        });
      setNotice(
        `Added ${reviewed.items.length} item${reviewed.items.length === 1 ? "" : "s"} to "${listName.trim()}".`,
      );
      setReviewingMeal(null);
      await reload();
    } catch {
      await reload();
      setError(
        "Some grocery items may already have been added. Review the list before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-labelledby="meal-heading">
      <h1 id="meal-heading">Weekly Meal Planner</h1>
      <p>Plan the meals that bring everyone together.</p>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <More title="Change week" hint={start}>
        <label>
          Week starting{" "}
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value || today())}
          />
        </label>
        <button type="button" onClick={() => setStart(today())}>
          Return to this week
        </button>
      </More>
      <MealWeekPath
        start={start}
        items={items}
        onPlan={begin}
        onEdit={edit}
        onRemove={(r) => void remove(r)}
        onReview={(r) => {
          setReviewingMeal(r.id);
          setListName("Main");
          setNotice("");
        }}
        busy={busy || loading}
      />
      {selectedMeal && (
        <section className="panel" aria-labelledby="grocery-review-heading">
          <h2 id="grocery-review-heading">
            Review ingredients for {selectedMeal.values.title}
          </h2>
          <label>
            Grocery list{" "}
            <input
              list="meal-grocery-list-names"
              maxLength={80}
              value={listName}
              onChange={(e) => setListName(e.target.value)}
            />
          </label>
          <datalist id="meal-grocery-list-names">
            {groceryLists.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          {plan.items.length ? (
            <>
              <p>
                These items will be added with quantity 1 and category “other”:
              </p>
              <ul>
                {plan.items.map((ingredient, i) => (
                  <li key={ingredient + i}>{ingredient}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>No new items to add for this grocery list.</p>
          )}
          {plan.alreadyListed.length > 0 && (
            <p role="status">
              Already on this list: {plan.alreadyListed.join(", ")}.
            </p>
          )}
          <button
            type="button"
            className="primary"
            disabled={busy || !listName.trim() || !plan.items.length}
            onClick={() => void addIngredientsToList()}
          >
            {busy ? "Adding..." : `Add ${plan.items.length} reviewed items`}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setReviewingMeal(null)}
          >
            Cancel
          </button>
        </section>
      )}
      <More
        title={editing ? "Edit this meal" : "Plan a meal"}
        hint={editing ? title : "Choose a day, a meal and what to cook"}
        open={editing !== null}
      >
        <form className="panel" onSubmit={(e) => void save(e)}>
          <label>
            Date{" "}
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label>
            Meal{" "}
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value as MealSlot)}
            >
              {mealSlots.map((meal) => (
                <option key={meal} value={meal}>
                  {meal}
                </option>
              ))}
            </select>
          </label>
          <label>
            Meal name{" "}
            <input
              ref={editor}
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Preparation notes{" "}
            <input value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
          <label>
            Ingredients, separated by commas or new lines{" "}
            <textarea
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              rows={3}
            />
          </label>
          <button
            type="submit"
            className="primary"
            disabled={busy || !!validateMeal(date, slot, title)}
          >
            {busy ? "Saving..." : editing ? "Save meal" : "Add meal"}
          </button>
          {editing && (
            <button type="button" disabled={busy} onClick={clear}>
              Cancel edit
            </button>
          )}
        </form>
      </More>
      {loading && <p role="status">Loading meals...</p>}
      <p className="warning">
        Pre-release personal meal planner. No grocery order is placed. Do not
        enter sensitive information. Friday is labeled for meal-planning
        convenience; meatless meals are not automatically assumed or enforced.
      </p>
    </section>
  );
}
