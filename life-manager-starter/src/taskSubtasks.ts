export type TaskSubtask = {
  title: string;
  completed: boolean;
};

export function parseSubtasks(serialized: string | undefined): TaskSubtask[] {
  if (!serialized) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error('Saved subtasks are invalid');
  }

  if (!Array.isArray(parsed)) throw new Error('Saved subtasks are invalid');

  return parsed.map((value): TaskSubtask => {
    if (
      !value ||
      typeof value !== 'object' ||
      !('title' in value) ||
      typeof value.title !== 'string' ||
      !value.title.trim() ||
      !('completed' in value) ||
      typeof value.completed !== 'boolean'
    ) {
      throw new Error('Saved subtasks are invalid');
    }

    return { title: value.title, completed: value.completed };
  });
}

export function serializeSubtasks(subtasks: TaskSubtask[]): string {
  return JSON.stringify(subtasks);
}

export function resetSubtasksForNextOccurrence(serialized: string | undefined): string | undefined {
  if (!serialized) return serialized;
  return serializeSubtasks(parseSubtasks(serialized).map(subtask => ({ ...subtask, completed: false })));
}
