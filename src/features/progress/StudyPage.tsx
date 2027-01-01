import { useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Assignments, Flashcards, Grades, StudyToday, Timetable } from '@/features/study/StudyTabs';
import { TrackerPage } from './TrackerPage';
import { useSubjects } from './trackers';

const TABS = ['Today', 'Timetable', 'Syllabus', 'Assignments', 'Flashcards', 'Grades'] as const;
type Tab = (typeof TABS)[number];

/** Everything for students: timetable, syllabus and exams, assignments, flashcards and grades. */
export function StudyPage() {
  const [tab, setTab] = useState<Tab>('Today');
  const tabs = (
    <div className="tag-filter study-tabs" role="tablist" aria-label="Study sections">
      {TABS.map((t) => (
        <button
          key={t}
          type="button"
          role="tab"
          className="chip"
          aria-selected={tab === t}
          aria-pressed={tab === t}
          onClick={() => setTab(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );

  if (tab === 'Syllabus')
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
        tabs={tabs}
      />
    );

  return (
    <>
      <PageHeader title="Study" subtitle="Timetable, assignments, flashcards and grades" />
      {tabs}
      {tab === 'Today' && <StudyToday />}
      {tab === 'Timetable' && <Timetable />}
      {tab === 'Assignments' && <Assignments />}
      {tab === 'Flashcards' && <Flashcards />}
      {tab === 'Grades' && <Grades />}
    </>
  );
}
