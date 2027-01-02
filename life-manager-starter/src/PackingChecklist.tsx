import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import { ThemedCenterpiece } from "./themed-centerpiece";
import "./packing-checklist.css";
const moduleId = "personal-packing-lists";
export function packingForTrip(rows: StoredRecord[], trip: string) {
  return rows
    .filter(
      (r) =>
        r.moduleId === moduleId &&
        r.workspaceId === "personal" &&
        (r.values.extra || "General") === trip,
    )
    .sort(
      (a, b) =>
        Number(a.values.stage === "packed") -
          Number(b.values.stage === "packed") ||
        a.values.title.localeCompare(b.values.title),
    );
}
export function PackingChecklist({ user }: { user: User }) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [trip, setTrip] = useState("General"),
    [newTrip, setNewTrip] = useState(""),
    [item, setItem] = useState(""),
    [notes, setNotes] = useState(""),
    [editing, setEditing] = useState<string | null>(null),
    [targetTrip, setTargetTrip] = useState("General"),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [selected, setSelected] = useState("");
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    try {
      const all = await createRecordsRepository(db, user.uid).list();
      setRows(
        all.filter(
          (r) => r.moduleId === moduleId && r.workspaceId === "personal",
        ),
      );
    } catch {
      setError("Could not load packing lists.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const trips = [
    ...new Set(["General", ...rows.map((r) => r.values.extra || "General")]),
  ].sort((a, b) => a.localeCompare(b));
  const visible = packingForTrip(rows, trip),
    packed = visible.filter((r) => r.values.stage === "packed").length;
  const activePacking = visible.find((r) => r.id === selected) ?? visible[0];
  const clear = () => {
    setItem("");
    setNotes("");
    setEditing(null);
    setTargetTrip(trip);
  };
  const beginEdit = (r: StoredRecord) => {
    setEditing(r.id);
    setItem(r.values.title);
    setNotes(r.values.notes || "");
    setTargetTrip(r.values.extra || "General");
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !item.trim()) return;
    setBusy(true);
    setError("");
    try {
      if (editing) {
        const original = rows.find((r) => r.id === editing);
        if (!original) throw new Error("Item no longer exists");
        await repo.update(editing, {
          ...original.values,
          title: item.trim(),
          notes,
          extra: targetTrip.trim() || "General",
        });
      } else
        await repo.create({
          moduleId,
          workspaceId: "personal",
          values: {
            title: item.trim(),
            extra: trip,
            notes,
            stage: "to pack",
            date: "",
          },
        });
      clear();
      await reload();
    } catch {
      setError("Could not save packing item. Your changes are preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function toggle(r: StoredRecord) {
    if (!repo || busy) return;
    setBusy(true);
    setError("");
    try {
      await repo.update(r.id, {
        ...r.values,
        stage: r.values.stage === "packed" ? "to pack" : "packed",
      });
      await reload();
    } catch {
      setError("Could not update packing item.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(r: StoredRecord) {
    if (
      !repo ||
      busy ||
      !window.confirm(`Remove ${r.values.title} from this list?`)
    )
      return;
    setBusy(true);
    try {
      await repo.remove(r.id);
      if (editing === r.id) clear();
      await reload();
    } catch {
      setError("Could not remove packing item.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="packing-checklist">
      <header>
        <p className="eyebrow">Personal · Travel</p>
        <h1>Packing Lists</h1>
        <p>
          Keep a separate checklist for each trip and check off items as they go
          into the bag.
        </p>
      </header>
      <section className="packing-workspace" aria-label="Open Suitcase">
        <ThemedCenterpiece
          kind="suitcase"
          feature="Open Suitcase"
          hint="Check items off as they go into the bag."
          items={visible.map((r) => ({
            id: r.id,
            title: r.values.title,
            meta: r.values.notes || r.values.stage,
            stage: r.values.stage,
            body: r.values.notes || undefined,
          }))}
          activeId={activePacking?.id}
          onSelect={setSelected}
          emptyText="No items yet. Add the first thing you need to bring."
        />
        <div className="packing-trip-controls">
          <label>
            Choose a list
            <select
              value={trip}
              onChange={(e) => {
                setTrip(e.target.value);
                clear();
              }}
            >
              {!trips.includes(trip) && <option value={trip}>{trip}</option>}
              {trips.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <More title="Start a new trip" hint="Make a list for another trip">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newTrip.trim()) {
                  setTrip(newTrip.trim().slice(0, 100));
                  setNewTrip("");
                  clear();
                }
              }}
            >
              <label>
                New trip name
                <input
                  maxLength={100}
                  value={newTrip}
                  onChange={(e) => setNewTrip(e.target.value)}
                  placeholder="e.g. Weekend away"
                />
              </label>
              <button type="submit" disabled={!newTrip.trim()}>
                Use this trip
              </button>
            </form>
          </More>
        </div>
        <p role="status">
          {packed} of {visible.length} items packed for {trip}.
        </p>
        <ul>
          {visible.map((r) => (
            <li key={r.id}>
              <label>
                <input
                  type="checkbox"
                  checked={r.values.stage === "packed"}
                  disabled={busy}
                  onChange={() => void toggle(r)}
                />
                <span>{r.values.title}</span>
              </label>
              {r.values.notes && <small>{r.values.notes}</small>}
              <button
                type="button"
                disabled={busy}
                onClick={() => beginEdit(r)}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void remove(r)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <More
          title={editing ? "Edit packing item" : "Add packing item"}
          hint={editing ? item : `Add an item to ${trip}`}
          open={editing !== null}
        >
          <form onSubmit={(e) => void save(e)}>
            <label>
              Item to pack
              <input
                required
                maxLength={160}
                value={item}
                onChange={(e) => setItem(e.target.value)}
              />
            </label>
            <label>
              Optional detail
              <input
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Quantity, person, or bag"
              />
            </label>
            {editing && (
              <label>
                Move to trip
                <input
                  maxLength={100}
                  value={targetTrip}
                  onChange={(e) => setTargetTrip(e.target.value)}
                />
              </label>
            )}
            <button type="submit" disabled={busy || !repo || !item.trim()}>
              {busy
                ? "Saving…"
                : editing
                  ? "Save item changes"
                  : "Add to this trip"}
            </button>
            {editing && (
              <button type="button" disabled={busy} onClick={clear}>
                Cancel edit
              </button>
            )}
          </form>
        </More>
        {loading && <p role="status">Loading packing items...</p>}
        {error && <p role="alert">{error}</p>}
      </section>
      <p className="warning">
        Private checklist only. No travel bookings or external connections.
      </p>
    </section>
  );
}
