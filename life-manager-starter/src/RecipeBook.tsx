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
import { ThemedCenterpiece } from "./themed-centerpiece";
import { More } from "./calm";
import "./kitchen-centers.css";
export function RecipeBook({ user }: { user: User }) {
  const [recipes, setRecipes] = useState<StoredRecord[]>([]),
    [title, setTitle] = useState(""),
    [ingredients, setIngredients] = useState(""),
    [instructions, setInstructions] = useState(""),
    [editing, setEditing] = useState<string | null>(null),
    [search, setSearch] = useState(""),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const editor = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    if (!db) {
      setError("Database is not configured.");
      setLoading(false);
      return;
    }
    try {
      const rows = await createRecordsRepository(db, user.uid).list();
      setRecipes(
        rows.filter(
          (r) =>
            r.moduleId === "recipes" &&
            r.workspaceId === "personal" &&
            typeof r.values?.title === "string",
        ),
      );
    } catch {
      setError("Could not load recipes. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void load();
  }, [load]);
  const clear = () => {
    setEditing(null);
    setTitle("");
    setIngredients("");
    setInstructions("");
  };
  const edit = (r: StoredRecord) => {
    setEditing(r.id);
    setTitle(r.values.title);
    setIngredients(r.values.ingredients || "");
    setInstructions(r.values.instructions || "");
    requestAnimationFrame(() => {
      editor.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      editor.current?.focus();
    });
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (
      !repo ||
      busy ||
      !title.trim() ||
      title.trim().length > 160 ||
      !ingredients.trim() ||
      !instructions.trim() ||
      ingredients.length > 4000 ||
      instructions.length > 8000
    )
      return;
    setBusy(true);
    setError("");
    try {
      const values = {
        title: title.trim(),
        ingredients: ingredients.trim(),
        instructions: instructions.trim(),
      };
      if (editing) await repo.update(editing, values);
      else
        await repo.create({
          moduleId: "recipes",
          workspaceId: "personal",
          values,
        });
      clear();
      await load();
    } catch {
      setError("Save failed. Your recipe remains in the form.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(r: StoredRecord) {
    if (!repo || busy || !window.confirm("Delete this recipe?")) return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(r.id);
      if (editing === r.id) clear();
      await load();
    } catch {
      setError("Delete failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  const visible = recipes.filter((r) =>
    `${r.values.title} ${r.values.ingredients || ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const active = visible.find((r) => r.id === selected) ?? visible[0];
  return (
    <section aria-labelledby="recipe-heading">
      <h1 id="recipe-heading">Recipe Book</h1>
      <p>A home for the recipes worth making again.</p>
      {error && (
        <div className="panel" role="alert">
          <p>{error}</p>
          <button
            type="button"
            disabled={busy || loading}
            onClick={() => void load()}
          >
            Retry loading
          </button>
        </div>
      )}
      <ThemedCenterpiece
        kind="bookshelf"
        feature="Open the cookbook"
        hint="Choose a recipe to read ingredients and instructions side by side."
        aboveStage={
          <>
            <p className="kitchen-eyebrow">From your personal collection</p>
            <label className="kitchen-recipe-search">
              Find a recipe
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or ingredient"
              />
            </label>
          </>
        }
        items={visible.map((r) => ({
          id: r.id,
          title: r.values.title,
        }))}
        activeId={active?.id}
        onSelect={setSelected}
        emptyText={
          recipes.length
            ? "No recipes match. Try another search."
            : "Your first recipe will appear here."
        }
      >
        {active && (
          <div className="kitchen-cookbook-pages">
            <article>
              <p className="kitchen-eyebrow">Ingredients</p>
              <h3>{active.values.title}</h3>
              <p>{active.values.ingredients}</p>
            </article>
            <article>
              <p className="kitchen-eyebrow">Method</p>
              <h3>Let's make it</h3>
              <p>{active.values.instructions}</p>
              <div className="kitchen-recipe-actions">
                <button
                  type="button"
                  disabled={busy || loading}
                  onClick={() => {
                    setSelected(active.id);
                    edit(active);
                  }}
                >
                  Edit recipe
                </button>
                <button
                  type="button"
                  disabled={busy || loading}
                  onClick={() => void remove(active)}
                >
                  Delete
                </button>
              </div>
            </article>
          </div>
        )}
      </ThemedCenterpiece>
      <More
        title={editing ? "Edit recipe" : "Add a recipe"}
        hint={editing ? title : "Name, ingredients and instructions"}
        open={editing !== null}
      >
        <form className="panel" onSubmit={(e) => void save(e)}>
          <label>
            Recipe name
            <input
              ref={editor}
              required
              maxLength={160}
              disabled={busy}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Ingredients (one per line)
            <textarea
              required
              rows={5}
              maxLength={4000}
              disabled={busy}
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
            />
          </label>
          <label>
            Instructions
            <textarea
              required
              rows={6}
              maxLength={8000}
              disabled={busy}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </label>
          <button
            className="primary"
            type="submit"
            disabled={
              busy ||
              !repo ||
              !title.trim() ||
              !ingredients.trim() ||
              !instructions.trim()
            }
          >
            {busy ? "Saving..." : editing ? "Save changes" : "Save recipe"}
          </button>
          {editing && (
            <button type="button" disabled={busy} onClick={clear}>
              Cancel editing
            </button>
          )}
        </form>
      </More>
      {loading && <p role="status">Loading recipes...</p>}
      <p className="warning">
        Private personal recipes. Development preview: use sample information.
      </p>
    </section>
  );
}
