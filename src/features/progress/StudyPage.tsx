import { TrackerPage } from './TrackerPage';
import { useSubjects } from './trackers';

export function StudyPage() {
  return (
    <TrackerPage
      store={useSubjects}
      title="Study"
      subtitle="Subjects, syllabus and exam countdowns"
      noun="subject"
      partNoun="topic"
      dueLabel="Exam"
      placeholder="Physics, CA Inter Law, UPSC Polity…"
      partsPlaceholder={'Kinematics\nLaws of motion\nWork and energy'}
      empty="Add a subject, paste its syllabus one topic per line, and set the exam date. Daybook tells you how many topics to cover each day."
    />
  );
}
