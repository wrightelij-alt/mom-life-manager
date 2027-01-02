import { useCallback, useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { KitchenShoppingReview } from "./KitchenShoppingReview";
import { PantryRestock } from "./PantryRestock";
import { CartPreparationBridge } from "./CartPreparationBridge";
import { RecipeMealScheduler } from "./RecipeMealScheduler";
import { RecipeIdeaPromotion } from "./RecipeIdeaPromotion";
import { FoodInventoryReview } from "./FoodInventoryReview";
import { MealIngredientReadiness } from "./MealIngredientReadiness";
import { KitchenWorkflowTabs } from "./KitchenWorkflowTabs";
import { More } from "./calm";
import "./kitchen-dashboard.css";
import "./kitchen-shopping-review.css";
const destinations = [
  {
    id: "weekly-meal-planner",
    label: "Weekly Meal Planner",
    description: "Plan the next meal",
    category: "Meals",
  },
  {
    id: "recipe-book",
    label: "Recipe Book",
    description: "Choose something to cook",
    category: "Recipes",
  },
  {
    id: "recipe-ideas",
    label: "Recipe Ideas",
    description: "Explore what to try",
    category: "Recipes",
  },
  {
    id: "grocery-list",
    label: "Grocery List",
    description: "Review what to buy",
    category: "Shopping",
  },
  {
    id: "online-grocery-ordering",
    label: "Cart Preparation",
    description: "Prepare an order, without checkout",
    category: "Shopping",
  },
  {
    id: "pantry-inventory",
    label: "Pantry",
    description: "Check what is on hand",
    category: "Inventory",
  },
  {
    id: "fridge-inventory",
    label: "Fridge",
    description: "Find what to use soon",
    category: "Inventory",
  },
  {
    id: "freezer-inventory",
    label: "Freezer",
    description: "See what is stored",
    category: "Inventory",
  },
  {
    id: "meal-prep-planner",
    label: "Meal Prep",
    description: "Prepare ahead",
    category: "Meals",
  },
  {
    id: "food-budget",
    label: "Food Budget",
    description: "Review spending plans",
    category: "Planning",
  },
] as const;
export function kitchenSummary(records: StoredRecord[]) {
  const personal = records.filter((r) => r.workspaceId === "personal");
  const count = (...ids: string[]) =>
    personal.filter((r) => ids.includes(r.moduleId)).length;
  return {
    meals: count("meals", "weekly-meal-planner", "meal-prep-planner"),
    recipes: count("recipes", "recipe-book", "recipe-ideas"),
    shopping: count("groceries", "grocery-list", "online-grocery-ordering"),
    inventory: count(
      "pantry-inventory",
      "fridge-inventory",
      "freezer-inventory",
    ),
  };
}
export function KitchenDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (page: string) => void;
}) {
  const [records, setRecords] = useState<StoredRecord[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const reload = useCallback(async () => {
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    try {
      const rows = await createRecordsRepository(db, user.uid).list();
      setRecords(rows);
      setError("");
    } catch {
      setError("Kitchen overview could not load.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const summary = kitchenSummary(records);
  return (
    <section className="kitchen-dashboard">
      <header>
        <p className="eyebrow">Kitchen · connected overview</p>
        <h1>The Family Table</h1>
        <p>
          Start with a meal, then move naturally through recipes, shopping and
          what is already at home.
        </p>
      </header>
      <div className="kitchen-table-center">
        <span className="table-cloth" aria-hidden="true" />
        <p className="eyebrow">Your kitchen at a glance</p>
        <div className="kitchen-table-counts">
          {Object.entries(summary).map(([name, value]) => (
            <div key={name} className="kitchen-place-setting" data-kind={name}>
              <strong>{loading ? "…" : value}</strong>
              <span>{name}</span>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="primary"
          onClick={() => onNavigate("weekly-meal-planner")}
        >
          Plan a meal →
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <More title="Kitchen pages" hint="10 pages in 5 groups">
        <div className="kitchen-table-path" aria-label="Kitchen workflow">
          {["Meals", "Recipes", "Shopping", "Inventory", "Planning"].map(
            (category) => (
              <section key={category}>
                <h2>{category}</h2>
                <div>
                  {destinations
                    .filter((d) => d.category === category)
                    .map((d) => (
                      <button
                        type="button"
                        key={d.id}
                        onClick={() => onNavigate(d.id)}
                      >
                        <strong>{d.label} ↗</strong>
                        <small>{d.description}</small>
                      </button>
                    ))}
                </div>
              </section>
            ),
          )}
        </div>
      </More>
      {!loading && !error && (
        <More
          title="Kitchen helpers"
          hint="Plan meals, know your stock, prepare shopping"
        >
          <KitchenWorkflowTabs
            plan={
              <>
                <RecipeIdeaPromotion
                  user={user}
                  records={records}
                  onChanged={reload}
                  onNavigate={onNavigate}
                />
                <RecipeMealScheduler
                  user={user}
                  records={records}
                  onAdded={reload}
                  onNavigate={onNavigate}
                />
                <MealIngredientReadiness
                  records={records}
                  onNavigate={onNavigate}
                />
              </>
            }
            stock={
              <>
                <FoodInventoryReview
                  user={user}
                  records={records}
                  onChanged={reload}
                  onNavigate={onNavigate}
                />
                <PantryRestock user={user} records={records} onAdded={reload} />
              </>
            }
            shop={
              <>
                <KitchenShoppingReview
                  records={records}
                  onNavigate={onNavigate}
                />
                <CartPreparationBridge
                  user={user}
                  records={records}
                  onAdded={reload}
                />
              </>
            }
          />
        </More>
      )}
      <p className="warning">
        This overview reads your private records. Cart preparation does not
        place orders or make purchases.
      </p>
    </section>
  );
}
