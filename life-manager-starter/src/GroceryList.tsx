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
import {
  groceryCategories,
  validateGrocery,
  type GroceryCategory,
} from "./grocery";
import { ThemedCenterpiece } from "./themed-centerpiece";
import { More } from "./calm";
import "./kitchen-centers.css";
export function GroceryList({ user }: { user: User }) {
  const [name, setName] = useState(""),
    [quantity, setQuantity] = useState("1"),
    [category, setCategory] = useState<GroceryCategory>("other"),
    [listName, setListName] = useState("Main"),
    [activeList, setActiveList] = useState("Main");
  const [items, setItems] = useState<StoredRecord[]>([]),
    [editing, setEditing] = useState<string | null>(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [loadFailed, setLoadFailed] = useState(false);
  const editor = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    setLoadFailed(false);
    if (!db) {
      setError("Database is not configured.");
      setLoadFailed(true);
      setLoading(false);
      return;
    }
    try {
      const rows = await createRecordsRepository(db, user.uid).list();
      setItems(
        rows.filter(
          (r) =>
            r.moduleId === "groceries" &&
            r.workspaceId === "personal" &&
            r.values &&
            typeof r.values.title === "string",
        ),
      );
    } catch {
      setError("Could not load groceries. Saved items have not been changed.");
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const focus = () =>
    requestAnimationFrame(() => {
      editor.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      editor.current?.focus();
    });
  const edit = (item: StoredRecord) => {
    setEditing(item.id);
    setName(item.values.title);
    setQuantity(item.values.quantity);
    setCategory(item.values.category as GroceryCategory);
    setListName(item.values.listName || "Main");
    focus();
  };
  const clear = () => {
    setEditing(null);
    setName("");
    setQuantity("1");
  };
  async function save(event: FormEvent) {
    event.preventDefault();
    if (
      !repo ||
      busy ||
      validateGrocery(name, quantity, category) ||
      !listName.trim()
    )
      return;
    setBusy(true);
    setError("");
    try {
      const values = {
        title: name.trim(),
        quantity: quantity.trim(),
        category,
        listName: listName.trim(),
        checked: "false",
      };
      if (editing) {
        const original = items.find((i) => i.id === editing);
        await repo.update(editing, {
          ...values,
          checked: original?.values.checked || "false",
        });
      } else
        await repo.create({
          moduleId: "groceries",
          workspaceId: "personal",
          values,
        });
      setActiveList(listName.trim());
      clear();
      await reload();
    } catch {
      setError("Save failed. Your form is preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function toggle(item: StoredRecord, checked: boolean) {
    if (!repo || busy) return;
    setBusy(true);
    setError("");
    try {
      await repo.update(item.id, {
        ...item.values,
        checked: checked ? "true" : "false",
      });
      await reload();
    } catch {
      setError("Could not update item.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(item: StoredRecord) {
    if (!repo || busy || !window.confirm("Delete this grocery item?")) return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(item.id);
      if (editing === item.id) clear();
      await reload();
    } catch {
      setError("Delete failed.");
    } finally {
      setBusy(false);
    }
  }
  const lists = [
    ...new Set(["Main", ...items.map((r) => r.values.listName || "Main")]),
  ];
  const shown = items.filter(
    (r) => (r.values.listName || "Main") === activeList,
  );
  const done = shown.filter((r) => r.values.checked === "true").length;
  const active = shown.find((r) => r.id === selected) ?? shown[0];
  return (
    <section aria-labelledby="grocery-heading">
      <h1 id="grocery-heading">Grocery Lists</h1>
      <p>Organize your shopping by aisle and check things off as you go.</p>
      {error && (
        <div role="alert" className="panel">
          <p>{error}</p>
          <button
            type="button"
            disabled={loading || busy}
            onClick={() => void reload()}
          >
            Retry loading
          </button>
        </div>
      )}
      {!loadFailed && (
        <ThemedCenterpiece
          kind="basket"
          feature="Gather what you need"
          hint="Move aisle by aisle. Check off what is already in your basket."
          aboveStage={
            <>
              <p className="kitchen-eyebrow">Your shopping walk</p>
              <div
                className="kitchen-list-tabs"
                role="group"
                aria-label="Choose grocery list"
              >
                {lists.map((v) => (
                  <button
                    type="button"
                    key={v}
                    aria-pressed={activeList === v}
                    onClick={() => setActiveList(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <div className="kitchen-grocery-progress">
                <strong>
                  {done} of {shown.length}
                </strong>
                <span>items gathered</span>
                <progress max={Math.max(shown.length, 1)} value={done}>
                  {done} of {shown.length}
                </progress>
              </div>
            </>
          }
          items={shown.map((r) => ({
            id: r.id,
            title: r.values.title,
            meta: `${r.values.quantity} · ${r.values.category}`,
            stage: r.values.checked === "true" ? "gathered" : "to gather",
          }))}
          activeId={active?.id}
          onSelect={setSelected}
          emptyText="Your basket is ready. Add an item to begin."
        >
          <div className="kitchen-aisles">
            {groceryCategories.map((category) => {
              const rows = shown.filter((r) => r.values.category === category);
              return rows.length ? (
                <section key={category}>
                  <h3>{category}</h3>
                  <ul>
                    {rows.map((r) => (
                      <li
                        key={r.id}
                        className={r.values.checked === "true" ? "gathered" : ""}
                      >
                        <label>
                          <input
                            type="checkbox"
                            checked={r.values.checked === "true"}
                            disabled={busy || loading}
                            onChange={(e) => void toggle(r, e.target.checked)}
                          />
                          <span>{r.values.title}</span>
                          <small>{r.values.quantity}</small>
                        </label>
                        <div>
                          <button
                            type="button"
                            disabled={busy || loading}
                            onClick={() => {
                              setSelected(r.id);
                              edit(r);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busy || loading}
                            onClick={() => void remove(r)}
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null;
            })}
          </div>
        </ThemedCenterpiece>
      )}
      <More
        title={editing ? "Edit grocery item" : "Add to your basket"}
        hint={editing ? name : "List, item, quantity and store category"}
        open={editing !== null}
      >
        <form className="panel" onSubmit={save}>
          <label>
            List name
            <input
              required
              maxLength={80}
              value={listName}
              onChange={(e) => setListName(e.target.value)}
            />
          </label>
          <label>
            Item
            <input
              ref={editor}
              required
              maxLength={160}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Quantity
            <input
              required
              maxLength={60}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </label>
          <label>
            Store category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GroceryCategory)}
            >
              {groceryCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="primary"
            disabled={
              busy ||
              !!validateGrocery(name, quantity, category) ||
              !listName.trim()
            }
          >
            {busy ? "Saving..." : editing ? "Save item" : "Add item"}
          </button>
          {editing && (
            <button type="button" disabled={busy} onClick={clear}>
              Cancel edit
            </button>
          )}
        </form>
      </More>
      {loading && <p role="status">Loading groceries...</p>}
      {loadFailed && (
        <p role="status">Groceries unavailable until loading succeeds.</p>
      )}
      <p className="warning">
        Pre-release list preparation only. No retailer checkout or automatic
        ordering.
      </p>
    </section>
  );
}
