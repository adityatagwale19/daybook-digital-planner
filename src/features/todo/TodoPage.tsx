import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { allTags, groupTasks } from '@/features/tasks/selectors';
import { useTasksStore } from '@/features/tasks/tasksStore';
import type { Task } from '@/features/tasks/types';
import { today } from '@/lib/date';
import { TaskEditor } from './TaskEditor';
import { TaskItem } from './TaskItem';
import './TodoPage.css';

/** How many finished tasks to show before "Show all". */
const DONE_PREVIEW = 5;

export function TodoPage() {
  const tasks = useTasksStore((s) => s.tasks);
  const addTask = useTasksStore((s) => s.addTask);

  const [draft, setDraft] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);
  const [showAllDone, setShowAllDone] = useState(false);

  const visible = tag ? tasks.filter((t) => t.tag === tag) : tasks;
  const sections = groupTasks(visible);
  const tags = allTags(tasks);
  const open = tasks.filter((t) => !t.done).length;

  const quickAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addTask({ title: draft, due: today(), tag: tag ?? '' });
    setDraft('');
  };

  return (
    <>
      <PageHeader
        title="To-do"
        subtitle={`${open} open task${open === 1 ? '' : 's'}`}
        actions={
          <button type="button" className="btn" onClick={() => setCreating(true)}>
            <Plus size={18} aria-hidden /> New
          </button>
        }
      />

      <form className="quick-add" onSubmit={quickAdd}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a task for today…"
          aria-label="Add a task for today"
        />
        <button type="submit" className="btn" disabled={!draft.trim()}>
          Add
        </button>
      </form>

      {tags.length > 0 && (
        <div className="tag-filter" role="group" aria-label="Filter by tag">
          <button
            type="button"
            className="chip"
            aria-pressed={tag === null}
            onClick={() => setTag(null)}
          >
            All
          </button>
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              className="chip"
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
            >
              #{t}
            </button>
          ))}
        </div>
      )}

      {sections.length === 0 && (
        <Card>
          <p className="empty">Nothing here yet. Add your first task above.</p>
        </Card>
      )}

      {sections.map((section) => {
        const list =
          section.id === 'done' && !showAllDone
            ? section.tasks.slice(0, DONE_PREVIEW)
            : section.tasks;
        return (
          <Card key={section.id} title={`${section.title} · ${section.tasks.length}`}>
            <ul className={`task-list section-${section.id}`}>
              {list.map((t) => (
                <TaskItem
                  key={t.id}
                  task={t}
                  onOpen={setEditing}
                  hideDate={section.id === 'today' || section.id === 'tomorrow'}
                />
              ))}
            </ul>
            {section.id === 'done' && section.tasks.length > DONE_PREVIEW && (
              <button type="button" className="link-btn" onClick={() => setShowAllDone((v) => !v)}>
                {showAllDone ? 'Show less' : `Show all ${section.tasks.length}`}
              </button>
            )}
          </Card>
        );
      })}

      <TaskEditor
        open={creating || editing !== null}
        task={editing}
        defaults={{ due: today(), tag: tag ?? '' }}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
      />
    </>
  );
}
