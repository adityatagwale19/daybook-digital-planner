import { TrackerPage } from './TrackerPage';
import { useCourses } from './trackers';

export function LearningPage() {
  return (
    <TrackerPage
      store={useCourses}
      title="Learning"
      subtitle="Courses, books and skills in progress"
      noun="course"
      partNoun="lesson"
      dueLabel="Finish by"
      placeholder="React course, Atomic Habits, Spoken English…"
      partsPlaceholder={'Module 1: Basics\nModule 2: Hooks\nModule 3: Project'}
      empty="Add a course or book and list its lessons or chapters. Tick them off as you go."
    />
  );
}
