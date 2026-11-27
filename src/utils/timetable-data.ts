import { ScheduleItem, TimetablePeriodSlot } from '../types';

export interface TimetablePeriod {
  period: number;
  timeRange: string;
  isBreak?: boolean;
  label?: string;
}

export const DEFAULT_SCHOOL_SLOTS: TimetablePeriodSlot[] = [
  { id: 'sch-p0', period: 0, startTime: '08:00', endTime: '08:45' },
  { id: 'sch-p1', period: 1, startTime: '08:55', endTime: '09:40' },
  { id: 'sch-p2', period: 2, startTime: '09:50', endTime: '10:35' },
  {
    id: 'sch-brk-1',
    period: -1,
    startTime: '10:35',
    endTime: '10:55',
    isBreak: true,
    label: 'СӘСКЕЛІК ҮЗІЛІС (MORNING BREAK)',
    visible: true,
  },
  { id: 'sch-p3', period: 3, startTime: '10:55', endTime: '11:40' },
  { id: 'sch-p4', period: 4, startTime: '11:50', endTime: '12:35' },
  {
    id: 'sch-brk-2',
    period: -2,
    startTime: '12:35',
    endTime: '13:25',
    isBreak: true,
    label: 'ТҮСКІ ҮЗІЛІС (LUNCH BREAK)',
    visible: true,
  },
  { id: 'sch-p5', period: 5, startTime: '13:25', endTime: '14:10' },
  { id: 'sch-p6', period: 6, startTime: '14:20', endTime: '15:05' },
  {
    id: 'sch-brk-3',
    period: -3,
    startTime: '15:05',
    endTime: '15:20',
    isBreak: true,
    label: 'ҮЗІЛІС (AFTERNOON BREAK)',
    visible: true,
  },
  { id: 'sch-p7', period: 7, startTime: '15:20', endTime: '16:05' },
  { id: 'sch-p8', period: 8, startTime: '16:15', endTime: '17:00' },
];

export const DEFAULT_TUTORING_SLOTS: TimetablePeriodSlot[] = [
  { id: 'tut-p1', period: 1, startTime: '17:15', endTime: '18:00' },
  { id: 'tut-p2', period: 2, startTime: '18:10', endTime: '18:55' },
  { id: 'tut-p3', period: 3, startTime: '19:05', endTime: '19:50' },
  { id: 'tut-p4', period: 4, startTime: '20:00', endTime: '20:45' },
  { id: 'tut-p5', period: 5, startTime: '20:55', endTime: '21:40' },
];

export function getDefaultSchoolSlots(): TimetablePeriodSlot[] {
  return DEFAULT_SCHOOL_SLOTS.map((s) => ({ ...s }));
}

export function getDefaultTutoringSlots(): TimetablePeriodSlot[] {
  return DEFAULT_TUTORING_SLOTS.map((s) => ({ ...s }));
}

export const SCHOOL_PERIODS: TimetablePeriod[] = DEFAULT_SCHOOL_SLOTS.map((s) => ({
  period: s.period,
  timeRange: `${s.startTime} – ${s.endTime}`,
  isBreak: s.isBreak,
  label: s.isBreak ? `${s.label} ${s.startTime} – ${s.endTime}` : s.label,
}));

export const TUTORING_PERIODS: TimetablePeriod[] = DEFAULT_TUTORING_SLOTS.map((s) => ({
  period: s.period,
  timeRange: `${s.startTime} – ${s.endTime}`,
  isBreak: s.isBreak,
  label: s.label,
}));

export const SCHOOL_WEEKDAYS = [
  { dayOfWeek: 1, nameKk: 'Дүйсенбі', nameEn: 'Monday', shortName: 'Дүй' },
  { dayOfWeek: 2, nameKk: 'Сейсенбі', nameEn: 'Tuesday', shortName: 'Сей' },
  { dayOfWeek: 3, nameKk: 'Сәрсенбі', nameEn: 'Wednesday', shortName: 'Сәр' },
  { dayOfWeek: 4, nameKk: 'Бейсенбі', nameEn: 'Thursday', shortName: 'Бей' },
  { dayOfWeek: 5, nameKk: 'Жұма', nameEn: 'Friday', shortName: 'Жұм' },
];

export const TUTORING_WEEKDAYS = [
  { dayOfWeek: 1, nameKk: 'Дүйсенбі', nameEn: 'Monday', shortName: 'Дүй' },
  { dayOfWeek: 2, nameKk: 'Сейсенбі', nameEn: 'Tuesday', shortName: 'Сей' },
  { dayOfWeek: 3, nameKk: 'Сәрсенбі', nameEn: 'Wednesday', shortName: 'Сәр' },
  { dayOfWeek: 4, nameKk: 'Бейсенбі', nameEn: 'Thursday', shortName: 'Бей' },
  { dayOfWeek: 5, nameKk: 'Жұма', nameEn: 'Friday', shortName: 'Жұм' },
  { dayOfWeek: 6, nameKk: 'Сенбі', nameEn: 'Saturday', shortName: 'Сен' },
  { dayOfWeek: 7, nameKk: 'Жексенбі', nameEn: 'Sunday', shortName: 'Жек' },
];

// Initial school timetable items with merged periods matching the reference requirements
export const INITIAL_SCHOOL_LESSONS: ScheduleItem[] = [
  // Monday (1)
  {
    id: 'school-mon-0',
    title: 'Consultation / Кеңес',
    groupName: '10C',
    room: 'B9',
    category: 'lecture',
    startTime: '08:00',
    endTime: '08:45',
    date: '2026-10-26',
    dayOfWeek: 1,
    startPeriod: 0,
    endPeriod: 0,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-mon-1',
    title: 'Algebra / Алгебра',
    groupName: '10B',
    room: 'B9',
    category: 'lecture',
    startTime: '08:55',
    endTime: '09:40',
    date: '2026-10-26',
    dayOfWeek: 1,
    startPeriod: 1,
    endPeriod: 1,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-mon-2',
    title: 'Geometry / Геометрия',
    groupName: '10B',
    room: 'B9',
    category: 'practice',
    startTime: '09:50',
    endTime: '10:35',
    date: '2026-10-26',
    dayOfWeek: 1,
    startPeriod: 2,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    // Merged period 3–4: Math, 10C, B9
    id: 'school-mon-3-4',
    title: 'Math',
    groupName: '10C',
    room: 'B9',
    category: 'lecture',
    startTime: '10:55',
    endTime: '12:35',
    date: '2026-10-26',
    dayOfWeek: 1,
    startPeriod: 3,
    endPeriod: 4,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-mon-5',
    title: 'Calculus / Талдау',
    groupName: '11A',
    room: 'B9',
    category: 'seminar',
    startTime: '13:25',
    endTime: '14:10',
    date: '2026-10-26',
    dayOfWeek: 1,
    startPeriod: 5,
    endPeriod: 5,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-mon-6',
    title: 'Curator Hour / Тәрбие сағаты',
    groupName: '10C',
    room: 'B9',
    category: 'work',
    startTime: '14:20',
    endTime: '15:05',
    date: '2026-10-26',
    dayOfWeek: 1,
    startPeriod: 6,
    endPeriod: 6,
    recurringWeekly: true,
    timetableType: 'school',
  },

  // Tuesday (2)
  {
    // Merged period 1–2: CS, 10 A/B/C, Comp Lab
    id: 'school-tue-1-2',
    title: 'CS',
    groupName: '10 A/B/C',
    room: 'Comp Lab',
    category: 'lab',
    startTime: '08:55',
    endTime: '10:35',
    date: '2026-10-27',
    dayOfWeek: 2,
    startPeriod: 1,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-tue-3',
    title: 'Informatics / Информатика',
    groupName: '9A',
    room: 'Comp Lab',
    category: 'practice',
    startTime: '10:55',
    endTime: '11:40',
    date: '2026-10-27',
    dayOfWeek: 2,
    startPeriod: 3,
    endPeriod: 3,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-tue-4',
    title: 'Algorithms / Алгоритмдер',
    groupName: '10B',
    room: 'Comp Lab',
    category: 'lecture',
    startTime: '11:50',
    endTime: '12:35',
    date: '2026-10-27',
    dayOfWeek: 2,
    startPeriod: 4,
    endPeriod: 4,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-tue-5',
    title: 'Calculus / Талдау',
    groupName: '11B',
    room: 'B10',
    category: 'lecture',
    startTime: '13:25',
    endTime: '14:10',
    date: '2026-10-27',
    dayOfWeek: 2,
    startPeriod: 5,
    endPeriod: 5,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    // Merged period 7–8: Math, 10C, B10
    id: 'school-tue-7-8',
    title: 'Math',
    groupName: '10C',
    room: 'B10',
    category: 'lecture',
    startTime: '15:20',
    endTime: '17:00',
    date: '2026-10-27',
    dayOfWeek: 2,
    startPeriod: 7,
    endPeriod: 8,
    recurringWeekly: true,
    timetableType: 'school',
  },

  // Wednesday (3)
  {
    id: 'school-wed-0',
    title: 'Olympiad Training',
    groupName: 'Team',
    room: 'B9',
    category: 'seminar',
    startTime: '08:00',
    endTime: '08:45',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 0,
    endPeriod: 0,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-wed-1',
    title: 'Math / Математика',
    groupName: '10A',
    room: 'B9',
    category: 'lecture',
    startTime: '08:55',
    endTime: '09:40',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 1,
    endPeriod: 1,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-wed-2',
    title: 'Math / Математика',
    groupName: '10C',
    room: 'B9',
    category: 'lecture',
    startTime: '09:50',
    endTime: '10:35',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 2,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-wed-3',
    title: 'Probability / Ықтималдық',
    groupName: '11A',
    room: 'B9',
    category: 'lecture',
    startTime: '10:55',
    endTime: '11:40',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 3,
    endPeriod: 3,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-wed-4',
    title: 'Geometry / Геометрия',
    groupName: '10A',
    room: 'B9',
    category: 'practice',
    startTime: '11:50',
    endTime: '12:35',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 4,
    endPeriod: 4,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-wed-5',
    title: 'Methodology / Әдістемелік',
    groupName: 'Teachers',
    room: 'Conf Room',
    category: 'work',
    startTime: '13:25',
    endTime: '14:10',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 5,
    endPeriod: 5,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-wed-6',
    title: 'Robotics Club',
    groupName: 'Club',
    room: 'Lab',
    category: 'practice',
    startTime: '14:20',
    endTime: '15:05',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 6,
    endPeriod: 6,
    recurringWeekly: true,
    timetableType: 'school',
  },

  // Thursday (4)
  {
    id: 'school-thu-1',
    title: 'Algebra / Алгебра',
    groupName: '10C',
    room: 'B12',
    category: 'lecture',
    startTime: '08:55',
    endTime: '09:40',
    date: '2026-10-29',
    dayOfWeek: 4,
    startPeriod: 1,
    endPeriod: 1,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-thu-2',
    title: 'Geometry / Геометрия',
    groupName: '10C',
    room: 'B12',
    category: 'practice',
    startTime: '09:50',
    endTime: '10:35',
    date: '2026-10-29',
    dayOfWeek: 4,
    startPeriod: 2,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-thu-3',
    title: 'CS / Информатика',
    groupName: '10A',
    room: 'Comp Lab',
    category: 'lab',
    startTime: '10:55',
    endTime: '11:40',
    date: '2026-10-29',
    dayOfWeek: 4,
    startPeriod: 3,
    endPeriod: 3,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-thu-4',
    title: 'CS / Информатика',
    groupName: '10B',
    room: 'Comp Lab',
    category: 'lab',
    startTime: '11:50',
    endTime: '12:35',
    date: '2026-10-29',
    dayOfWeek: 4,
    startPeriod: 4,
    endPeriod: 4,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-thu-5',
    title: 'Math Lab / Практикум',
    groupName: '11B',
    room: 'B12',
    category: 'practice',
    startTime: '13:25',
    endTime: '14:10',
    date: '2026-10-29',
    dayOfWeek: 4,
    startPeriod: 5,
    endPeriod: 5,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-thu-7',
    title: 'Кафедра мәжілісі',
    groupName: 'Math Dept',
    room: '304 ауд.',
    category: 'work',
    startTime: '15:20',
    endTime: '16:05',
    date: '2026-10-29',
    dayOfWeek: 4,
    startPeriod: 7,
    endPeriod: 7,
    recurringWeekly: true,
    timetableType: 'school',
  },

  // Friday (5)
  {
    // Merged period 1–2: Math, 10C, B23
    id: 'school-fri-1-2',
    title: 'Math',
    groupName: '10C',
    room: 'B23',
    category: 'lecture',
    startTime: '08:55',
    endTime: '10:35',
    date: '2026-10-30',
    dayOfWeek: 5,
    startPeriod: 1,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-fri-3',
    title: 'Algebra / Алгебра',
    groupName: '10B',
    room: 'B23',
    category: 'lecture',
    startTime: '10:55',
    endTime: '11:40',
    date: '2026-10-30',
    dayOfWeek: 5,
    startPeriod: 3,
    endPeriod: 3,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-fri-4',
    title: 'Test Review / Бақылау',
    groupName: '10C',
    room: 'B23',
    category: 'practice',
    startTime: '11:50',
    endTime: '12:35',
    date: '2026-10-30',
    dayOfWeek: 5,
    startPeriod: 4,
    endPeriod: 4,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-fri-5',
    title: 'Consultation',
    groupName: '10C',
    room: 'B23',
    category: 'tutoring',
    startTime: '13:25',
    endTime: '14:10',
    date: '2026-10-30',
    dayOfWeek: 5,
    startPeriod: 5,
    endPeriod: 5,
    recurringWeekly: true,
    timetableType: 'school',
  },
  {
    id: 'school-fri-6',
    title: 'Grading & Office hour',
    groupName: 'Faculty',
    room: 'Staff Room',
    category: 'work',
    startTime: '14:20',
    endTime: '15:05',
    date: '2026-10-30',
    dayOfWeek: 5,
    startPeriod: 6,
    endPeriod: 6,
    recurringWeekly: true,
    timetableType: 'school',
  },
];

// Initial evening tutoring timetable items with merged periods (Monday through Sunday)
export const INITIAL_TUTORING_LESSONS: ScheduleItem[] = [
  // Monday (1): Idil, 5, Math rus across periods 4–5
  {
    id: 'tutor-mon-1',
    title: 'Math SAT',
    groupName: 'Nurlan, 11',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '17:15',
    endTime: '18:00',
    date: '2026-10-26',
    dayOfWeek: 1,
    startPeriod: 1,
    endPeriod: 1,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-mon-2',
    title: 'Math kaz',
    groupName: 'Amina, 9',
    room: 'Room 3',
    category: 'tutoring',
    startTime: '18:10',
    endTime: '18:55',
    date: '2026-10-26',
    dayOfWeek: 1,
    startPeriod: 2,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    // Merged periods 4–5: Idil, 5, Math rus
    id: 'tutor-mon-4-5',
    title: 'Math rus',
    groupName: 'Idil, 5',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '20:00',
    endTime: '21:40',
    date: '2026-10-26',
    dayOfWeek: 1,
    startPeriod: 4,
    endPeriod: 5,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },

  // Tuesday (2)
  {
    id: 'tutor-tue-1',
    title: 'Geometry',
    groupName: 'Dias, 10',
    room: 'Room 2',
    category: 'tutoring',
    startTime: '17:15',
    endTime: '18:00',
    date: '2026-10-27',
    dayOfWeek: 2,
    startPeriod: 1,
    endPeriod: 1,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-tue-2',
    title: 'Math',
    groupName: 'Alikhan, 8',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '18:10',
    endTime: '18:55',
    date: '2026-10-27',
    dayOfWeek: 2,
    startPeriod: 2,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-tue-3',
    title: 'Olympiad Math',
    groupName: 'Sanzhar, 7',
    room: 'Room 1',
    category: 'tutoring',
    startTime: '19:05',
    endTime: '19:50',
    date: '2026-10-27',
    dayOfWeek: 2,
    startPeriod: 3,
    endPeriod: 3,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },

  // Wednesday (3)
  {
    id: 'tutor-wed-2',
    title: 'Algebra',
    groupName: 'Madina, 9',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '18:10',
    endTime: '18:55',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 2,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-wed-3',
    title: 'Geometry',
    groupName: 'Aruzhan, 8',
    room: 'Room 3',
    category: 'tutoring',
    startTime: '19:05',
    endTime: '19:50',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 3,
    endPeriod: 3,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-wed-4',
    title: 'Calculus',
    groupName: 'Timur, 11',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '20:00',
    endTime: '20:45',
    date: '2026-10-28',
    dayOfWeek: 3,
    startPeriod: 4,
    endPeriod: 4,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },

  // Thursday (4)
  {
    id: 'tutor-thu-1',
    title: 'Math kaz',
    groupName: 'Amina, 9',
    room: 'Room 3',
    category: 'tutoring',
    startTime: '17:15',
    endTime: '18:00',
    date: '2026-10-29',
    dayOfWeek: 4,
    startPeriod: 1,
    endPeriod: 1,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-thu-2',
    title: 'Geometry',
    groupName: 'Dias, 10',
    room: 'Room 2',
    category: 'tutoring',
    startTime: '18:10',
    endTime: '18:55',
    date: '2026-10-29',
    dayOfWeek: 4,
    startPeriod: 2,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-thu-3',
    title: 'Math',
    groupName: 'Alikhan, 8',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '19:05',
    endTime: '19:50',
    date: '2026-10-29',
    dayOfWeek: 4,
    startPeriod: 3,
    endPeriod: 3,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },

  // Friday (5): Idil, 5, Math Rus across periods 4–5
  {
    id: 'tutor-fri-1',
    title: 'Math',
    groupName: 'Arman, 6',
    room: 'Room 1',
    category: 'tutoring',
    startTime: '17:15',
    endTime: '18:00',
    date: '2026-10-30',
    dayOfWeek: 5,
    startPeriod: 1,
    endPeriod: 1,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-fri-2',
    title: 'Algebra',
    groupName: 'Dana, 10',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '18:10',
    endTime: '18:55',
    date: '2026-10-30',
    dayOfWeek: 5,
    startPeriod: 2,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    // Merged periods 4–5: Idil, 5, Math Rus
    id: 'tutor-fri-4-5',
    title: 'Math Rus',
    groupName: 'Idil, 5',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '20:00',
    endTime: '21:40',
    date: '2026-10-30',
    dayOfWeek: 5,
    startPeriod: 4,
    endPeriod: 5,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },

  // Saturday (6)
  {
    // Merged periods 1–2: Math Olympiad
    id: 'tutor-sat-1-2',
    title: 'Math Olympiad',
    groupName: 'Group A',
    room: 'Room 101',
    category: 'tutoring',
    startTime: '17:15',
    endTime: '18:55',
    date: '2026-10-31',
    dayOfWeek: 6,
    startPeriod: 1,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-sat-3',
    title: 'Olympiad Math',
    groupName: 'Sanzhar, 7',
    room: 'Room 1',
    category: 'tutoring',
    startTime: '19:05',
    endTime: '19:50',
    date: '2026-10-31',
    dayOfWeek: 6,
    startPeriod: 3,
    endPeriod: 3,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-sat-4',
    title: 'SAT Prep',
    groupName: 'Nurlan, 11',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '20:00',
    endTime: '20:45',
    date: '2026-10-31',
    dayOfWeek: 6,
    startPeriod: 4,
    endPeriod: 4,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },

  // Sunday (7)
  {
    id: 'tutor-sun-2',
    title: 'SAT Math',
    groupName: 'Nurlan, 11',
    room: 'Zoom',
    category: 'tutoring',
    startTime: '18:10',
    endTime: '18:55',
    date: '2026-11-01',
    dayOfWeek: 7,
    startPeriod: 2,
    endPeriod: 2,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
  {
    id: 'tutor-sun-3',
    title: 'NIS Prep',
    groupName: '6-grade group',
    room: 'Room 102',
    category: 'tutoring',
    startTime: '19:05',
    endTime: '19:50',
    date: '2026-11-01',
    dayOfWeek: 7,
    startPeriod: 3,
    endPeriod: 3,
    recurringWeekly: true,
    timetableType: 'tutoring',
  },
];

// Helper to determine the period of a lesson if startPeriod is not set
export function inferPeriodFromTime(
  timeStr: string,
  isTutoring = false,
  customSlots?: TimetablePeriodSlot[]
): { startPeriod: number; endPeriod: number } {
  const [h, m] = (timeStr || '09:00').split(':').map(Number);
  const minutes = (h || 0) * 60 + (m || 0);

  if (customSlots && customSlots.length > 0) {
    const teachingSlots = customSlots.filter((s) => !s.isBreak);
    if (teachingSlots.length > 0) {
      let closest = teachingSlots[0];
      let minDiff = Infinity;
      for (const slot of teachingSlots) {
        const [sh, sm] = slot.startTime.split(':').map(Number);
        const [eh, em] = slot.endTime.split(':').map(Number);
        const startMin = (sh || 0) * 60 + (sm || 0);
        const endMin = (eh || 0) * 60 + (em || 0);
        if (minutes >= startMin && minutes < endMin) {
          return { startPeriod: slot.period, endPeriod: slot.period };
        }
        const diff = Math.abs(minutes - startMin);
        if (diff < minDiff) {
          minDiff = diff;
          closest = slot;
        }
      }
      return { startPeriod: closest.period, endPeriod: closest.period };
    }
  }

  if (isTutoring) {
    if (minutes < 18 * 60) return { startPeriod: 1, endPeriod: 1 };
    if (minutes < 19 * 60) return { startPeriod: 2, endPeriod: 2 };
    if (minutes < 20 * 60) return { startPeriod: 3, endPeriod: 3 };
    if (minutes < 21 * 60) return { startPeriod: 4, endPeriod: 4 };
    return { startPeriod: 5, endPeriod: 5 };
  }

  // School
  if (minutes < 8 * 60 + 50) return { startPeriod: 0, endPeriod: 0 };
  if (minutes < 9 * 60 + 45) return { startPeriod: 1, endPeriod: 1 };
  if (minutes < 10 * 60 + 45) return { startPeriod: 2, endPeriod: 2 };
  if (minutes < 11 * 60 + 45) return { startPeriod: 3, endPeriod: 3 };
  if (minutes < 12 * 60 + 45) return { startPeriod: 4, endPeriod: 4 };
  if (minutes < 14 * 60 + 15) return { startPeriod: 5, endPeriod: 5 };
  if (minutes < 15 * 60 + 10) return { startPeriod: 6, endPeriod: 6 };
  if (minutes < 16 * 60 + 10) return { startPeriod: 7, endPeriod: 7 };
  return { startPeriod: 8, endPeriod: 8 };
}

export function getPeriodTimeRange(
  slots: TimetablePeriodSlot[],
  startPeriod: number,
  endPeriod: number
): { startTime: string; endTime: string } | null {
  const teaching = slots.filter((s) => !s.isBreak);
  const startSlot = teaching.find((s) => s.period === startPeriod);
  const endSlot = teaching.find((s) => s.period === endPeriod);
  if (startSlot && endSlot) {
    return { startTime: startSlot.startTime, endTime: endSlot.endTime };
  }
  if (startSlot) {
    return { startTime: startSlot.startTime, endTime: startSlot.endTime };
  }
  return null;
}

export function syncLessonsWithSlots(
  lessons: ScheduleItem[],
  slots: TimetablePeriodSlot[],
  timetableType: 'school' | 'tutoring'
): ScheduleItem[] {
  return lessons.map((lesson) => {
    const lessonType =
      lesson.timetableType || (lesson.category === 'tutoring' ? 'tutoring' : 'school');
    if (lessonType !== timetableType) return lesson;
    if (typeof lesson.startPeriod !== 'number') return lesson;
    const endP = typeof lesson.endPeriod === 'number' ? lesson.endPeriod : lesson.startPeriod;
    const range = getPeriodTimeRange(slots, lesson.startPeriod, endP);
    if (!range) return lesson;
    return {
      ...lesson,
      startTime: range.startTime,
      endTime: range.endTime,
    };
  });
}

function getSlotSpanIndices(
  teachingSlots: TimetablePeriodSlot[],
  startPeriod: number,
  endPeriod: number
): [number, number] | null {
  const sIdx = teachingSlots.findIndex((s) => s.period === startPeriod);
  const eIdx = teachingSlots.findIndex((s) => s.period === endPeriod);
  if (sIdx === -1 && eIdx === -1) return null;
  const start = sIdx === -1 ? eIdx : sIdx;
  const end = eIdx === -1 ? sIdx : eIdx;
  return start <= end ? [start, end] : [end, start];
}

export function findLessonConflict(
  candidate: {
    id?: string;
    dayOfWeek: number;
    startPeriod: number;
    endPeriod: number;
    startTime?: string;
    endTime?: string;
    timetableType: 'school' | 'tutoring';
  },
  existingLessons: ScheduleItem[],
  slots: TimetablePeriodSlot[]
): ScheduleItem | null {
  const teachingSlots = slots.filter((s) => !s.isBreak);
  const candSpan = getSlotSpanIndices(teachingSlots, candidate.startPeriod, candidate.endPeriod);

  const candDay = candidate.dayOfWeek === 0 ? 7 : candidate.dayOfWeek;

  for (const item of existingLessons) {
    if (candidate.id && item.id === candidate.id) continue;
    const itemType = item.timetableType || (item.category === 'tutoring' ? 'tutoring' : 'school');
    if (itemType !== candidate.timetableType) continue;

    let itemDay = item.dayOfWeek;
    if (typeof itemDay !== 'number' && item.date) {
      const jsDay = new Date(item.date).getDay();
      itemDay = jsDay === 0 ? 7 : jsDay;
    }
    const normalizedItemDay = itemDay === 0 ? 7 : itemDay ?? 1;
    if (normalizedItemDay !== candDay) continue;

    const itemStartP =
      typeof item.startPeriod === 'number'
        ? item.startPeriod
        : inferPeriodFromTime(item.startTime, candidate.timetableType === 'tutoring', slots).startPeriod;
    const itemEndP =
      typeof item.endPeriod === 'number'
        ? item.endPeriod
        : inferPeriodFromTime(item.endTime, candidate.timetableType === 'tutoring', slots).endPeriod;

    const itemSpan = getSlotSpanIndices(teachingSlots, itemStartP, itemEndP);

    if (candSpan && itemSpan) {
      if (candSpan[0] <= itemSpan[1] && candSpan[1] >= itemSpan[0]) {
        return item;
      }
    } else {
      // Fallback numeric period overlap
      const cMin = Math.min(candidate.startPeriod, candidate.endPeriod);
      const cMax = Math.max(candidate.startPeriod, candidate.endPeriod);
      const iMin = Math.min(itemStartP, itemEndP);
      const iMax = Math.max(itemStartP, itemEndP);
      if (cMin <= iMax && cMax >= iMin) {
        return item;
      }
    }
  }

  return null;
}

export function getTeachingRowSpan(
  slots: TimetablePeriodSlot[],
  startPeriod: number,
  endPeriod: number
): { startRowIdx: number; endRowIdx: number; rowSpan: number; teachingCount: number } | null {
  const visibleSlots = slots.filter((s) => !s.isBreak || s.visible !== false);
  const startRowIdx = visibleSlots.findIndex((s) => !s.isBreak && s.period === startPeriod);
  const endRowIdx = visibleSlots.findIndex((s) => !s.isBreak && s.period === endPeriod);
  if (startRowIdx === -1) return null;
  const resolvedEndIdx = endRowIdx >= startRowIdx ? endRowIdx : startRowIdx;
  const teachingCount = visibleSlots
    .slice(startRowIdx, resolvedEndIdx + 1)
    .filter((s) => !s.isBreak).length;
  return {
    startRowIdx,
    endRowIdx: resolvedEndIdx,
    rowSpan: resolvedEndIdx - startRowIdx + 1,
    teachingCount: Math.max(1, teachingCount),
  };
}

