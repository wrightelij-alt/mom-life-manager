import { describe, expect, it } from 'vitest';
import { parseSubtasks, resetSubtasksForNextOccurrence, serializeSubtasks } from './taskSubtasks';

describe('task subtasks', () => {
  it('supports tasks created before subtasks existed', () => {
    expect(parseSubtasks(undefined)).toEqual([]);
    expect(parseSubtasks('')).toEqual([]);
  });

  it('round-trips checklist progress', () => {
    const subtasks = [{ title: 'Gather supplies', completed: true }];
    expect(parseSubtasks(serializeSubtasks(subtasks))).toEqual(subtasks);
  });

  it('rejects malformed saved data instead of dropping checklist state', () => {
    expect(() => parseSubtasks('{')).toThrow('Saved subtasks are invalid');
    expect(() => parseSubtasks('[{"title":"Task","completed":"yes"}]')).toThrow('Saved subtasks are invalid');
  });

  it('resets checklist progress for a new recurring occurrence', () => {
    expect(resetSubtasksForNextOccurrence('[{"title":"Gather supplies","completed":true}]'))
      .toBe('[{"title":"Gather supplies","completed":false}]');
    expect(resetSubtasksForNextOccurrence(undefined)).toBeUndefined();
  });
});
