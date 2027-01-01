import { FileActions } from '@/components/FileActions';
import { exportTasks, importTasks } from '@/features/io/pageFiles';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Plus } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { allTags, groupTasks } from '@/features/tasks/selectors';
import { useTasksStore } from '@/features/tasks/tasksStore';
import type { Task } from '@/features/tasks/types';
import { today } from '@/lib/date';
import { BoardView } from './BoardView';
import { QuickAdd } from './QuickAdd';
import { MatrixView } from './MatrixView';
import { TaskEditor } from './TaskEditor';
import { TaskItem } from './TaskItem';
import { Empty } from '@/components/Empty';
import './TodoPage.css';

/** How many finished tasks to show before "Show all". */
const DONE_PREVIEW = 5;

const VIEWS = [
  { id: 'list', label: 'List' },
  { id: 'board', label: 'Board' },
  { id: 'matrix', label: 'Matrix' },
] as const;

type View = (typeof VIEWS)[number]['id'];

export function TodoPage() {
  const tasks = useTasksStore((s) => s.tasks);

  const [params, setParams] = useSearchParams();
  const view: View = VIEWS.some((v) => v.id === params.get('view'))
    ? (params.get('view') as View)
    : 'list';
  const setView = (v: View) => setParams(v === 'list' ? {} : { view: v }, { replace: true });

  const [tag, setTag] = useState<string | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);
  const [showAllDone, setShowAllDone] = useState(false);

  const visible = tag ? tasks.filter((t) => t.tag === tag) : tasks;
  const sections = groupTasks(visible);
  const tags = allTags(tasks);
  const open = tasks.filter((t) => !t.done).length;

  // The + menu links here with ?new=task to open a blank task.
  const newFromLink = params.get('new') === 'task';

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
      <div className="page-files">
        <FileActions
          exports={[{ label: 'All tasks (.csv)', run: exportTasks }]}
          imports={[
            { label: 'Tasks from .csv or a text list', accept: '.csv,.txt,.md', read: importTasks },
          ]}
        />
      </div>

      <QuickAdd defaultTag={tag ?? ''} />

      <div className="todo-toolbar">
        <div className="segmented" role="group" aria-label="View">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => setView(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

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

      {view === 'board' && <BoardView tasks={visible} onOpen={setEditing} />}
      {view === 'matrix' && <MatrixView tasks={visible} onOpen={setEditing} />}

      {view === 'list' && sections.length === 0 && (
        <Card>
          <Empty sticker="list">Nothing here yet. Add your first task above.</Empty>
        </Card>
      )}

      {view === 'list' &&
        sections.map((section) => {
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
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => setShowAllDone((v) => !v)}
                >
                  {showAllDone ? 'Show less' : `Show all ${section.tasks.length}`}
                </button>
              )}
            </Card>
          );
        })}

      <TaskEditor
        open={creating || newFromLink || editing !== null}
        task={editing}
        defaults={{ due: today(), tag: tag ?? '' }}
        onClose={() => {
          setCreating(false);
          setEditing(null);
          if (newFromLink) setParams({}, { replace: true });
        }}
      />
    </>
  );
}
