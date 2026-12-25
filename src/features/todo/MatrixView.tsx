import { QUADRANTS, quadrantOf } from '@/features/tasks/matrix';
import { sortTasks } from '@/features/tasks/selectors';
import type { Task } from '@/features/tasks/types';
import { TaskItem } from './TaskItem';
import './MatrixView.css';

interface Props {
  tasks: Task[];
  onOpen: (task: Task) => void;
}

/** Open tasks sorted into the four Eisenhower boxes. Change priority or date to move one. */
export function MatrixView({ tasks, onOpen }: Props) {
  const open = tasks.filter((t) => !t.done);

  return (
    <div className="matrix">
      {QUADRANTS.map((q) => {
        const list = open.filter((t) => quadrantOf(t) === q.id).sort(sortTasks);
        return (
          <section key={q.id} className={`matrix-box q-${q.id}`} aria-label={q.title}>
            <h2>
              {q.title} <span>{list.length}</span>
            </h2>
            <p>{q.hint}</p>
            <ul className="task-list">
              {list.map((t) => (
                <TaskItem key={t.id} task={t} onOpen={onOpen} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
