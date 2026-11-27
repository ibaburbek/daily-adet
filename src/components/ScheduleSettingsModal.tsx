import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Settings,
  Clock,
  Calendar,
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Save,
  AlertTriangle,
  CheckCircle2,
  Coffee,
  GraduationCap,
  Moon,
  Eye,
  EyeOff,
  MapPin,
  Users,
  BookOpen,
} from 'lucide-react';
import { ScheduleItem, TimetablePeriodSlot } from '../types';
import { useApp } from '../context/AppContext';
import {
  getDefaultSchoolSlots,
  getDefaultTutoringSlots,
  INITIAL_SCHOOL_LESSONS,
  INITIAL_TUTORING_LESSONS,
  findLessonConflict,
  getPeriodTimeRange,
  syncLessonsWithSlots,
} from '../utils/timetable-data';

interface ScheduleSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'school' | 'tutoring';
}

const SCHOOL_DAYS = [
  { value: 1, label: 'Дүйсенбі (Mon)', short: 'Дүй' },
  { value: 2, label: 'Сейсенбі (Tue)', short: 'Сей' },
  { value: 3, label: 'Сәрсенбі (Wed)', short: 'Сәр' },
  { value: 4, label: 'Бейсенбі (Thu)', short: 'Бей' },
  { value: 5, label: 'Жұма (Fri)', short: 'Жұм' },
];

const TUTORING_DAYS = [
  ...SCHOOL_DAYS,
  { value: 6, label: 'Сенбі (Sat)', short: 'Сен' },
  { value: 7, label: 'Жексенбі (Sun)', short: 'Жек' },
];

const CATEGORY_OPTIONS = [
  { value: 'lecture', label: 'Дәріс (Lecture)' },
  { value: 'practice', label: 'Практика (Practice)' },
  { value: 'lab', label: 'Зертхана (Lab)' },
  { value: 'tutoring', label: 'Репетиторлық (Tutoring)' },
  { value: 'seminar', label: 'Семинар (Seminar)' },
  { value: 'work', label: 'Мәжіліс / Жұмыс' },
  { value: 'other', label: 'Басқа (Other)' },
];

function getLessonType(item: ScheduleItem): 'school' | 'tutoring' {
  return item.timetableType || (item.category === 'tutoring' ? 'tutoring' : 'school');
}

export const ScheduleSettingsModal: React.FC<ScheduleSettingsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'school',
}) => {
  const {
    schoolSlots,
    tutoringSlots,
    schedule,
    saveScheduleSettings,
    resetTimetableToDefault,
    selectedDateStr,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'school' | 'tutoring'>(initialTab);
  const [subSection, setSubSection] = useState<'lessons' | 'slots'>('lessons');

  // Local draft copies so Cancel discards unsaved edits cleanly
  const [draftSchoolSlots, setDraftSchoolSlots] = useState<TimetablePeriodSlot[]>([]);
  const [draftTutoringSlots, setDraftTutoringSlots] = useState<TimetablePeriodSlot[]>([]);
  const [draftSchedule, setDraftSchedule] = useState<ScheduleItem[]>([]);

  // Filter & lesson editor state
  const [dayFilter, setDayFilter] = useState<number | 'all'>('all');
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [isAddingLesson, setIsAddingLesson] = useState(false);

  // Lesson form fields
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonGroup, setLessonGroup] = useState('');
  const [lessonRoom, setLessonRoom] = useState('');
  const [lessonNotes, setLessonNotes] = useState('');
  const [lessonDay, setLessonDay] = useState<number>(1);
  const [lessonStartPeriod, setLessonStartPeriod] = useState<number>(1);
  const [lessonEndPeriod, setLessonEndPeriod] = useState<number>(1);
  const [lessonCategory, setLessonCategory] = useState<string>('lecture');
  const [lessonError, setLessonError] = useState<string | null>(null);

  // Global / slot errors & confirmations
  const [slotError, setSlotError] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  // Initialize drafts when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setSubSection('lessons');
    setDraftSchoolSlots(schoolSlots.map((s) => ({ ...s })));
    setDraftTutoringSlots(tutoringSlots.map((s) => ({ ...s })));
    setDraftSchedule(schedule.map((item) => ({ ...item })));
    setDayFilter('all');
    setEditingLessonId(null);
    setIsAddingLesson(false);
    setLessonError(null);
    setSlotError(null);
    setShowResetConfirm(false);
    setInlineNotice(null);
  }, [isOpen, initialTab, schoolSlots, tutoringSlots, schedule]);

  // Active tab computed lists
  const activeSlots = activeTab === 'school' ? draftSchoolSlots : draftTutoringSlots;
  const setActiveSlots =
    activeTab === 'school' ? setDraftSchoolSlots : setDraftTutoringSlots;

  const activeTeachingSlots = useMemo(
    () => activeSlots.filter((s) => !s.isBreak),
    [activeSlots]
  );

  const activeDays = activeTab === 'school' ? SCHOOL_DAYS : TUTORING_DAYS;

  const activeLessons = useMemo(() => {
    return draftSchedule
      .filter((item) => getLessonType(item) === activeTab)
      .filter((item) => {
        if (dayFilter === 'all') return true;
        const d = item.dayOfWeek === 0 ? 7 : item.dayOfWeek ?? 1;
        return d === dayFilter;
      })
      .sort((a, b) => {
        const da = a.dayOfWeek === 0 ? 7 : a.dayOfWeek ?? 1;
        const db = b.dayOfWeek === 0 ? 7 : b.dayOfWeek ?? 1;
        if (da !== db) return da - db;
        const pa = a.startPeriod ?? 0;
        const pb = b.startPeriod ?? 0;
        if (pa !== pb) return pa - pb;
        return a.startTime.localeCompare(b.startTime);
      });
  }, [draftSchedule, activeTab, dayFilter]);

  if (!isOpen) return null;

  // Switch between School and Evening Tutoring tabs cleanly
  const handleSwitchTab = (tab: 'school' | 'tutoring') => {
    setActiveTab(tab);
    setDayFilter('all');
    setEditingLessonId(null);
    setIsAddingLesson(false);
    setLessonError(null);
    setSlotError(null);
    setShowResetConfirm(false);
  };

  // --- TIME SLOT & BREAK HANDLERS ---
  const handleUpdateSlot = (slotId: string, updates: Partial<TimetablePeriodSlot>) => {
    setSlotError(null);
    setActiveSlots((prev) =>
      prev.map((slot) => (slot.id === slotId ? { ...slot, ...updates } : slot))
    );
  };

  const handleUpdatePeriodNumber = (slotId: string, newPeriodValue: number) => {
    if (Number.isNaN(newPeriodValue)) return;
    setSlotError(null);

    const targetSlot = activeSlots.find((s) => s.id === slotId);
    if (!targetSlot || targetSlot.isBreak) return;

    const oldPeriod = targetSlot.period;
    const duplicate = activeSlots.some(
      (s) => !s.isBreak && s.id !== slotId && s.period === newPeriodValue
    );
    if (duplicate) {
      setSlotError(`№${newPeriodValue} сабақ нөмірі осы кестеде бұрыннан бар.`);
    }

    setActiveSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, period: newPeriodValue } : s))
    );

    // Keep lessons linked to this slot synced to the new period number
    if (!duplicate && oldPeriod !== newPeriodValue) {
      setDraftSchedule((prev) =>
        prev.map((lesson) => {
          if (getLessonType(lesson) !== activeTab) return lesson;
          const nextStart = lesson.startPeriod === oldPeriod ? newPeriodValue : lesson.startPeriod;
          const nextEnd = lesson.endPeriod === oldPeriod ? newPeriodValue : lesson.endPeriod;
          return {
            ...lesson,
            startPeriod: nextStart,
            endPeriod: nextEnd,
          };
        })
      );
    }
  };

  const handleMoveSlot = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= activeSlots.length) return;
    setActiveSlots((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
  };

  const handleDeleteSlot = (slotId: string) => {
    const slot = activeSlots.find((s) => s.id === slotId);
    if (!slot) return;
    if (!slot.isBreak && activeTeachingSlots.length <= 1) {
      setSlotError('Кемінде бір оқу сабақ уақыты қалуы тиіс.');
      return;
    }
    setSlotError(null);
    setActiveSlots((prev) => prev.filter((s) => s.id !== slotId));
  };

  const handleAddPeriod = () => {
    setSlotError(null);
    const maxPeriod = activeTeachingSlots.reduce(
      (max, s) => (s.period > max ? s.period : max),
      0
    );
    const lastSlot = activeSlots[activeSlots.length - 1];
    let defaultStart = '17:10';
    let defaultEnd = '17:55';

    if (lastSlot) {
      const [eh, em] = lastSlot.endTime.split(':').map(Number);
      const startTotal = (eh || 0) * 60 + (em || 0) + 10;
      const endTotal = startTotal + 45;
      const fmt = (mins: number) => {
        const clamped = Math.min(23 * 60 + 55, Math.max(0, mins));
        const h = String(Math.floor(clamped / 60)).padStart(2, '0');
        const m = String(clamped % 60).padStart(2, '0');
        return `${h}:${m}`;
      };
      defaultStart = fmt(startTotal);
      defaultEnd = fmt(endTotal);
      if (defaultStart >= defaultEnd) {
        defaultStart = '21:45';
        defaultEnd = '22:30';
      }
    }

    const nextSlot: TimetablePeriodSlot = {
      id: `${activeTab}-p-${Date.now()}`,
      period: maxPeriod + 1,
      startTime: defaultStart,
      endTime: defaultEnd,
    };

    setActiveSlots((prev) => [...prev, nextSlot]);
  };

  const handleAddBreak = () => {
    setSlotError(null);
    const nextBreak: TimetablePeriodSlot = {
      id: `${activeTab}-brk-${Date.now()}`,
      period: -Math.floor(Date.now() % 10000),
      startTime: '10:35',
      endTime: '10:50',
      isBreak: true,
      label: 'ҮЗІЛІС (BREAK)',
      visible: true,
    };
    setActiveSlots((prev) => [...prev, nextBreak]);
  };

  // --- LESSON EDITOR HANDLERS ---
  const openAddLessonForm = () => {
    const firstPeriod = activeTeachingSlots[0]?.period ?? 1;
    setEditingLessonId(null);
    setIsAddingLesson(true);
    setLessonTitle('');
    setLessonGroup('');
    setLessonRoom('');
    setLessonNotes('');
    setLessonDay(dayFilter === 'all' ? 1 : dayFilter);
    setLessonStartPeriod(firstPeriod);
    setLessonEndPeriod(firstPeriod);
    setLessonCategory(activeTab === 'tutoring' ? 'tutoring' : 'lecture');
    setLessonError(null);
  };

  const openEditLessonForm = (lesson: ScheduleItem) => {
    setIsAddingLesson(false);
    setEditingLessonId(lesson.id);
    setLessonTitle(lesson.title);
    setLessonGroup(lesson.groupName || '');
    setLessonRoom(lesson.room || '');
    setLessonNotes(lesson.notes || '');
    const normalizedDay = lesson.dayOfWeek === 0 ? 7 : lesson.dayOfWeek ?? 1;
    setLessonDay(activeTab === 'school' && normalizedDay > 5 ? 1 : normalizedDay);
    const sP = lesson.startPeriod ?? activeTeachingSlots[0]?.period ?? 1;
    const eP = lesson.endPeriod ?? sP;
    setLessonStartPeriod(sP);
    setLessonEndPeriod(eP);
    setLessonCategory(lesson.category || (activeTab === 'tutoring' ? 'tutoring' : 'lecture'));
    setLessonError(null);
  };

  const closeLessonForm = () => {
    setIsAddingLesson(false);
    setEditingLessonId(null);
    setLessonError(null);
  };

  const handleStartPeriodSelect = (newStartPeriod: number) => {
    setLessonStartPeriod(newStartPeriod);
    const sIdx = activeTeachingSlots.findIndex((s) => s.period === newStartPeriod);
    const eIdx = activeTeachingSlots.findIndex((s) => s.period === lessonEndPeriod);
    if (eIdx < sIdx) {
      setLessonEndPeriod(newStartPeriod);
    }
    setLessonError(null);
  };

  const handleEndPeriodSelect = (newEndPeriod: number) => {
    setLessonEndPeriod(newEndPeriod);
    setLessonError(null);
  };

  const handleSaveLessonForm = () => {
    if (!lessonTitle.trim()) {
      setLessonError('Сабақ атауын енгізіңіз (Lesson title is required).');
      return;
    }

    const sIdx = activeTeachingSlots.findIndex((s) => s.period === lessonStartPeriod);
    const eIdx = activeTeachingSlots.findIndex((s) => s.period === lessonEndPeriod);
    if (sIdx === -1 || eIdx === -1) {
      setLessonError('Жарамды басталу және аяқталу сабақ нөмірін таңдаңыз.');
      return;
    }
    if (eIdx < sIdx) {
      setLessonError('Аяқталу сабағы басталу сабағынан кем болмауы тиіс.');
      return;
    }

    // Overlap check!
    const conflict = findLessonConflict(
      {
        id: editingLessonId || undefined,
        dayOfWeek: lessonDay,
        startPeriod: lessonStartPeriod,
        endPeriod: lessonEndPeriod,
        timetableType: activeTab,
      },
      draftSchedule,
      activeSlots
    );

    if (conflict) {
      const dayLabel =
        activeDays.find((d) => d.value === lessonDay)?.label || `Day ${lessonDay}`;
      const cStart = conflict.startPeriod ?? '?';
      const cEnd = conflict.endPeriod ?? cStart;
      const periodText = cStart === cEnd ? `${cStart}-сабақ` : `${cStart}–${cEnd} сабақтар`;
      setLessonError(
        `Уақыт қабаттасуы (Overlap warning)! ${dayLabel} күні ${periodText} аралығында «${conflict.title}${
          conflict.groupName ? ` (${conflict.groupName})` : ''
        }» сабағы бар. Алдымен басқа күн немесе бос сабақ нөмірін таңдаңыз.`
      );
      return;
    }

    const range = getPeriodTimeRange(activeSlots, lessonStartPeriod, lessonEndPeriod) || {
      startTime: '09:00',
      endTime: '09:45',
    };

    if (editingLessonId) {
      setDraftSchedule((prev) =>
        prev.map((item) =>
          item.id === editingLessonId
            ? {
                ...item,
                title: lessonTitle.trim(),
                groupName: lessonGroup.trim() || undefined,
                room: lessonRoom.trim() || undefined,
                notes: lessonNotes.trim() || undefined,
                dayOfWeek: lessonDay,
                startPeriod: lessonStartPeriod,
                endPeriod: lessonEndPeriod,
                startTime: range.startTime,
                endTime: range.endTime,
                category: lessonCategory,
                timetableType: activeTab,
                recurringWeekly: true,
              }
            : item
        )
      );
      setInlineNotice(`«${lessonTitle.trim()}» жаңартылды — сақтау үшін «Save Changes» басыңыз.`);
    } else {
      const newLesson: ScheduleItem = {
        id: `${activeTab}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: lessonTitle.trim(),
        groupName: lessonGroup.trim() || undefined,
        room: lessonRoom.trim() || undefined,
        notes: lessonNotes.trim() || undefined,
        date: selectedDateStr,
        dayOfWeek: lessonDay,
        startPeriod: lessonStartPeriod,
        endPeriod: lessonEndPeriod,
        startTime: range.startTime,
        endTime: range.endTime,
        category: lessonCategory,
        timetableType: activeTab,
        recurringWeekly: true,
        completed: false,
      };
      setDraftSchedule((prev) => [...prev, newLesson]);
      setInlineNotice(`«${lessonTitle.trim()}» қосылды — сақтау үшін «Save Changes» басыңыз.`);
    }

    closeLessonForm();
  };

  const handleDeleteLesson = (id: string) => {
    setDraftSchedule((prev) => prev.filter((item) => item.id !== id));
    if (editingLessonId === id) {
      closeLessonForm();
    }
  };

  // --- SAVE / CANCEL / RESET HANDLERS ---
  const validateSlots = (slots: TimetablePeriodSlot[], label: string): string | null => {
    const seenPeriods = new Set<number>();
    for (const s of slots) {
      if (!s.startTime || !s.endTime || s.startTime >= s.endTime) {
        return `${label}: «${
          s.isBreak ? s.label || 'Үзіліс' : `${s.period}-сабақ`
        }» уақыты қате (${s.startTime} – ${s.endTime}). Аяқталу уақыты басталу уақытынан кейін болуы керек.`;
      }
      if (!s.isBreak) {
        if (seenPeriods.has(s.period)) {
          return `${label}: №${s.period} сабақ нөмірі қайталанып тұр.`;
        }
        seenPeriods.add(s.period);
      }
    }
    return null;
  };

  const handleSaveAllChanges = () => {
    const schoolErr = validateSlots(draftSchoolSlots, 'School Schedule');
    if (schoolErr) {
      setActiveTab('school');
      setSubSection('slots');
      setSlotError(schoolErr);
      return;
    }

    const tutoringErr = validateSlots(draftTutoringSlots, 'Evening Tutoring');
    if (tutoringErr) {
      setActiveTab('tutoring');
      setSubSection('slots');
      setSlotError(tutoringErr);
      return;
    }

    // Sync times cleanly across both timetables
    let syncedSchedule = syncLessonsWithSlots(draftSchedule, draftSchoolSlots, 'school');
    syncedSchedule = syncLessonsWithSlots(syncedSchedule, draftTutoringSlots, 'tutoring');

    saveScheduleSettings({
      schoolSlots: draftSchoolSlots,
      tutoringSlots: draftTutoringSlots,
      schedule: syncedSchedule,
    });

    onClose();
  };

  const handleConfirmResetActiveTab = () => {
    if (activeTab === 'school') {
      const defSlots = getDefaultSchoolSlots();
      setDraftSchoolSlots(defSlots);
      setDraftSchedule((prev) => {
        const keepTutoring = prev.filter((item) => getLessonType(item) === 'tutoring');
        return [...INITIAL_SCHOOL_LESSONS.map((l) => ({ ...l })), ...keepTutoring];
      });
      resetTimetableToDefault('school');
      setInlineNotice('Мектеп кестесі бастапқы күйге қайтарылды (Репетиторлық кесте сақталды).');
    } else {
      const defSlots = getDefaultTutoringSlots();
      setDraftTutoringSlots(defSlots);
      setDraftSchedule((prev) => {
        const keepSchool = prev.filter((item) => getLessonType(item) !== 'tutoring');
        return [...keepSchool, ...INITIAL_TUTORING_LESSONS.map((l) => ({ ...l }))];
      });
      resetTimetableToDefault('tutoring');
      setInlineNotice('Репетиторлық кесте бастапқы күйге қайтарылды (Мектеп кестесі сақталды).');
    }

    setShowResetConfirm(false);
    closeLessonForm();
    setSlotError(null);
  };

  // Compute span summary for currently edited lesson
  const previewSpanCount = useMemo(() => {
    const sIdx = activeTeachingSlots.findIndex((s) => s.period === lessonStartPeriod);
    const eIdx = activeTeachingSlots.findIndex((s) => s.period === lessonEndPeriod);
    if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) return 1;
    return eIdx - sIdx + 1;
  }, [activeTeachingSlots, lessonStartPeriod, lessonEndPeriod]);

  const endPeriodOptions = useMemo(() => {
    const sIdx = activeTeachingSlots.findIndex((s) => s.period === lessonStartPeriod);
    if (sIdx === -1) return activeTeachingSlots;
    return activeTeachingSlots.slice(sIdx);
  }, [activeTeachingSlots, lessonStartPeriod]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
      <div
        className="w-full max-w-4xl max-h-[92vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden animate-pop my-auto"
        style={{
          backgroundColor: 'var(--color-card-bg)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Top Modal Header */}
        <div
          className="px-4 sm:px-6 py-4 border-b flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--color-sec-bg)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: 'var(--color-card-bg)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-accent-primary)',
              }}
            >
              <Settings className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[var(--color-text-primary)] truncate">
                Schedule Settings — Кесте баптаулары
              </h2>
              <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                Уақыт аралықтары, үзілістер мен сабақтарды толық өңдеу
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-card-bg)] transition-colors"
            title="Жабу / Cancel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two Independent Timetable Tabs */}
        <div
          className="px-4 sm:px-6 pt-3 pb-3 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0"
          style={{ borderColor: 'var(--color-border-subtle)' }}
        >
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-sec-bg)]">
            <button
              type="button"
              onClick={() => handleSwitchTab('school')}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'school'
                  ? 'bg-[var(--color-accent-primary)] text-[#101923] shadow-xs'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>School Schedule</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTab('tutoring')}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'tutoring'
                  ? 'bg-[var(--color-accent-primary)] text-[#101923] shadow-xs'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Moon className="w-4 h-4 shrink-0" />
              <span>Evening Tutoring Schedule</span>
            </button>
          </div>

          {/* Sub-section Switcher: Lessons vs Time Slots & Breaks */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-sec-bg)] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setSubSection('lessons')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                subSection === 'lessons'
                  ? 'bg-[var(--color-card-bg)] text-[var(--color-accent-primary)] border border-[var(--color-accent-primary)]/40 shadow-2xs'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Сабақтар (Lessons)</span>
            </button>
            <button
              type="button"
              onClick={() => setSubSection('slots')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                subSection === 'slots'
                  ? 'bg-[var(--color-card-bg)] text-[var(--color-accent-primary)] border border-[var(--color-accent-primary)]/40 shadow-2xs'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Уақыттар мен үзіліс (Time Slots)</span>
            </button>
          </div>
        </div>

        {/* Inline Notice Banner */}
        {inlineNotice && (
          <div className="mx-4 sm:mx-6 mt-3 px-3.5 py-2.5 rounded-xl bg-[var(--color-accent-primary)]/15 border border-[var(--color-accent-primary)]/40 text-[var(--color-accent-primary)] text-xs font-medium flex items-center justify-between gap-2 shrink-0">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {inlineNotice}
            </span>
            <button
              type="button"
              onClick={() => setInlineNotice(null)}
              className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {subSection === 'slots' ? (
            /* ======================== SUB-TAB: TIME SLOTS & BREAKS ======================== */
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                    {activeTab === 'school'
                      ? 'Мектеп кестесінің уақыттары мен үзілістері (Дүй–Жұм)'
                      : 'Кешкі репетиторлық пара уақыттары (Дүй–Жек)'}
                  </h3>
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    24-сағаттық формат (HH:mm). Уақытты, сабақ нөмірін, ретін және үзіліс көрінуін өңдеңіз.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleAddPeriod}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--color-accent-primary)] text-[#101923] active:scale-95 shadow-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Жаңа сабақ уақыты</span>
                  </button>
                  {activeTab === 'school' && (
                    <button
                      type="button"
                      onClick={handleAddBreak}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--color-border)] bg-[var(--color-sec-bg)] text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)] active:scale-95 cursor-pointer"
                    >
                      <Coffee className="w-3.5 h-3.5 text-[var(--color-accent-primary)]" />
                      <span>Үзіліс қосу</span>
                    </button>
                  )}
                </div>
              </div>

              {slotError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{slotError}</span>
                </div>
              )}

              {/* Slots list */}
              <div className="space-y-2">
                {activeSlots.map((slot, index) => (
                  <div
                    key={slot.id}
                    className={`rounded-xl p-3 border transition-all ${
                      slot.isBreak
                        ? 'bg-[var(--color-sec-bg)]/80 border-[var(--color-accent-primary)]/40'
                        : 'bg-[var(--color-sec-bg)] border-[var(--color-border)]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                      {/* Left: Reorder + Type/Period Number */}
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {/* Reorder Up/Down */}
                        <div className="flex items-center gap-0.5 bg-[var(--color-card-bg)] rounded-lg border border-[var(--color-border)] p-0.5">
                          <button
                            type="button"
                            onClick={() => handleMoveSlot(index, -1)}
                            disabled={index === 0}
                            className="p-1 rounded hover:text-[var(--color-accent-primary)] disabled:opacity-30 text-[var(--color-text-secondary)]"
                            title="Жоғары жылжыту"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSlot(index, 1)}
                            disabled={index === activeSlots.length - 1}
                            className="p-1 rounded hover:text-[var(--color-accent-primary)] disabled:opacity-30 text-[var(--color-text-secondary)]"
                            title="Төмен жылжыту"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {slot.isBreak ? (
                          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-[var(--color-accent-primary)]/20 text-[var(--color-accent-primary)] border border-[var(--color-accent-primary)]/40 shrink-0">
                              Үзіліс / Түскі ас
                            </span>
                            <input
                              type="text"
                              value={slot.label || ''}
                              onChange={(e) =>
                                handleUpdateSlot(slot.id, { label: e.target.value })
                              }
                              placeholder="Үзіліс атауы (мысалы: ТҮСКІ ҮЗІЛІС)"
                              className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[var(--color-accent-primary)]"
                            />
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <label className="text-[11px] font-semibold text-[var(--color-text-secondary)]">
                              № Сабақ:
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={20}
                              value={slot.period}
                              onChange={(e) =>
                                handleUpdatePeriodNumber(slot.id, Number(e.target.value))
                              }
                              className="w-16 px-2.5 py-1.5 rounded-lg border text-xs font-bold text-center outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[var(--color-accent-primary)]"
                            />
                          </div>
                        )}
                      </div>

                      {/* Right: Start/End Time (24h) + Visibility (for break) + Delete */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="time"
                            value={slot.startTime}
                            onChange={(e) =>
                              handleUpdateSlot(slot.id, { startTime: e.target.value })
                            }
                            aria-label="Басталу уақыты"
                            className="px-2 py-1.5 rounded-lg border text-xs font-mono outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[var(--color-accent-primary)]"
                          />
                          <span className="text-xs text-[var(--color-text-muted)]">–</span>
                          <input
                            type="time"
                            value={slot.endTime}
                            onChange={(e) =>
                              handleUpdateSlot(slot.id, { endTime: e.target.value })
                            }
                            aria-label="Аяқталу уақыты"
                            className="px-2 py-1.5 rounded-lg border text-xs font-mono outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[var(--color-accent-primary)]"
                          />
                        </div>

                        {slot.isBreak && (
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateSlot(slot.id, { visible: slot.visible === false })
                            }
                            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                              slot.visible !== false
                                ? 'bg-[var(--color-accent-primary)]/15 text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/40'
                                : 'bg-[var(--color-card-bg)] text-[var(--color-text-muted)] border-[var(--color-border)]'
                            }`}
                            title="Кестеде көрсету / жасыру"
                          >
                            {slot.visible !== false ? (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>Көрсетіледі</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>Жасырулы</span>
                              </>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slot.id)}
                          className="p-1.5 rounded-lg border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                          title="Жою"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* ======================== SUB-TAB: WEEKLY LESSONS ======================== */
            <div className="space-y-4">
              {/* Header + Day Filter + Add Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                    {activeTab === 'school'
                      ? 'Мектеп сабақтары (Дүйсенбі — Жұма)'
                      : 'Кешкі репетиторлық сабақтар (Дүйсенбі — Жексенбі)'}
                  </h3>
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    Сабақ қосыңыз, күнін немесе ұзақтығын (мыс: 3–4 ➔ 3–5 немесе 3) өзгертіңіз.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openAddLessonForm}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--color-accent-primary)] text-[#101923] active:scale-95 shadow-xs self-start sm:self-auto cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Жаңа сабақ қосу</span>
                </button>
              </div>

              {/* Day filter pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setDayFilter('all')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    dayFilter === 'all'
                      ? 'bg-[var(--color-accent-primary)] text-[#101923] border-[var(--color-accent-primary)]'
                      : 'bg-[var(--color-sec-bg)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  Барлығы
                </button>
                {activeDays.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setDayFilter(d.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      dayFilter === d.value
                        ? 'bg-[var(--color-accent-primary)] text-[#101923] border-[var(--color-accent-primary)]'
                        : 'bg-[var(--color-sec-bg)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    {d.short}
                  </button>
                ))}
              </div>

              {/* Add / Edit Lesson Form Card */}
              {(isAddingLesson || editingLessonId) && (
                <div
                  className="rounded-2xl p-4 border-2 space-y-3.5"
                  style={{
                    backgroundColor: 'var(--color-sec-bg)',
                    borderColor: 'var(--color-accent-primary)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs sm:text-sm font-bold text-[var(--color-accent-primary)]">
                      {editingLessonId ? 'Сабақты өңдеу (Edit Lesson)' : 'Жаңа сабақ (New Lesson)'}
                    </h4>
                    <button
                      type="button"
                      onClick={closeLessonForm}
                      className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                    >
                      Жабу
                    </button>
                  </div>

                  {lessonError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{lessonError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1 sm:col-span-1">
                      <label className="text-[11px] font-semibold text-[var(--color-text-primary)]">
                        Сабақ атауы *
                      </label>
                      <input
                        type="text"
                        value={lessonTitle}
                        onChange={(e) => setLessonTitle(e.target.value)}
                        placeholder="Мысалы: Math, CS"
                        className="w-full px-3 py-2 rounded-xl border text-xs outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[var(--color-accent-primary)]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--color-text-primary)] flex items-center gap-1">
                        <Users className="w-3 h-3 text-[var(--color-accent-primary)]" />
                        Сынып / Оқушы
                      </label>
                      <input
                        type="text"
                        value={lessonGroup}
                        onChange={(e) => setLessonGroup(e.target.value)}
                        placeholder="10A, 10C, Idil, 5..."
                        className="w-full px-3 py-2 rounded-xl border text-xs outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[var(--color-accent-primary)]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--color-text-primary)] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[var(--color-accent-primary)]" />
                        Кабинет / Орны
                      </label>
                      <input
                        type="text"
                        value={lessonRoom}
                        onChange={(e) => setLessonRoom(e.target.value)}
                        placeholder="B12, Comp Lab, Zoom..."
                        className="w-full px-3 py-2 rounded-xl border text-xs outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[var(--color-accent-primary)]"
                      />
                    </div>
                  </div>

                  {/* Day, Start Period, End Period, Category */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--color-text-primary)] flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[var(--color-accent-primary)]" />
                        Апта күні (Day)
                      </label>
                      <select
                        value={lessonDay}
                        onChange={(e) => {
                          setLessonDay(Number(e.target.value));
                          setLessonError(null);
                        }}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)]"
                      >
                        {activeDays.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--color-text-primary)]">
                        Басталу сабағы (Start)
                      </label>
                      <select
                        value={lessonStartPeriod}
                        onChange={(e) => handleStartPeriodSelect(Number(e.target.value))}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)]"
                      >
                        {activeTeachingSlots.map((s) => (
                          <option key={s.id} value={s.period}>
                            {s.period}-сабақ ({s.startTime}–{s.endTime})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--color-text-primary)]">
                        Аяқталу сабағы (End)
                      </label>
                      <select
                        value={lessonEndPeriod}
                        onChange={(e) => handleEndPeriodSelect(Number(e.target.value))}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)]"
                      >
                        {endPeriodOptions.map((s) => (
                          <option key={s.id} value={s.period}>
                            {s.period}-сабақ ({s.startTime}–{s.endTime})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--color-text-primary)]">
                        Түрі / Санат
                      </label>
                      <select
                        value={lessonCategory}
                        onChange={(e) => setLessonCategory(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)]"
                      >
                        {CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Notes + Merged Cell Preview */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-[11px] font-semibold text-[var(--color-text-primary)]">
                        Сипаттама / Ескертпе (Description)
                      </label>
                      <input
                        type="text"
                        value={lessonNotes}
                        onChange={(e) => setLessonNotes(e.target.value)}
                        placeholder="Тақырып, үй тапсырмасы немесе қосымша мәлімет..."
                        className="w-full px-3 py-2 rounded-xl border text-xs outline-none bg-[var(--color-card-bg)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[var(--color-accent-primary)]"
                      />
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-[var(--color-accent-primary)]/15 text-[var(--color-accent-primary)] border border-[var(--color-accent-primary)]/30">
                        {previewSpanCount > 1
                          ? `⚡ ${previewSpanCount} жол бірігеді (Merged)`
                          : '1 ұяшық (Single)'}
                      </span>
                      <button
                        type="button"
                        onClick={handleSaveLessonForm}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--color-accent-primary)] text-[#101923] active:scale-95 cursor-pointer"
                      >
                        {editingLessonId ? 'Қолдану' : 'Тізімге қосу'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Existing Lessons List */}
              {activeLessons.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">
                  Таңдалған сүзгі бойынша сабақтар табылмады.
                </div>
              ) : (
                <div className="space-y-2">
                  {activeLessons.map((lesson) => {
                    const dayNum = lesson.dayOfWeek === 0 ? 7 : lesson.dayOfWeek ?? 1;
                    const dayObj = activeDays.find((d) => d.value === dayNum);
                    const sP = lesson.startPeriod ?? 1;
                    const eP = lesson.endPeriod ?? sP;
                    const isMerged = eP > sP;
                    const timeRange = getPeriodTimeRange(activeSlots, sP, eP);

                    return (
                      <div
                        key={lesson.id}
                        className={`rounded-xl p-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-all ${
                          editingLessonId === lesson.id
                            ? 'border-[var(--color-accent-primary)] bg-[var(--color-sec-bg)] ring-1 ring-[var(--color-accent-primary)]/40'
                            : 'border-[var(--color-border)] bg-[var(--color-sec-bg)] hover:border-[var(--color-accent-primary)]/40'
                        }`}
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[var(--color-card-bg)] text-[var(--color-accent-primary)] border border-[var(--color-border)]">
                              {dayObj?.label || `Day ${dayNum}`}
                            </span>
                            <span className="text-[11px] font-mono font-semibold text-[var(--color-text-primary)]">
                              {isMerged ? `${sP}–${eP} сабақ` : `${sP}-сабақ`}
                              {timeRange
                                ? ` (${timeRange.startTime}–${timeRange.endTime})`
                                : ` (${lesson.startTime}–${lesson.endTime})`}
                            </span>
                            {isMerged && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-accent-primary)]/15 text-[var(--color-accent-primary)] border border-[var(--color-accent-primary)]/30">
                                Біріктірілген
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="text-sm font-bold text-[var(--color-text-primary)]">
                              {lesson.title}
                            </span>
                            {lesson.groupName && (
                              <span className="text-xs font-semibold text-[var(--color-accent-secondary)]">
                                • {lesson.groupName}
                              </span>
                            )}
                            {lesson.room && (
                              <span className="text-xs text-[var(--color-text-muted)]">
                                • {lesson.room}
                              </span>
                            )}
                          </div>

                          {lesson.notes && (
                            <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                              {lesson.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => openEditLessonForm(lesson)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card-bg)] text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-accent-primary)] hover:border-[var(--color-accent-primary)]/40 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Өңдеу</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLesson(lesson.id)}
                            className="p-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card-bg)] text-[var(--color-text-muted)] hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                            title="Өшіру"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer with Reset Confirmation, Cancel, Save Changes */}
        <div
          className="px-4 sm:px-6 py-3.5 border-t space-y-3 shrink-0"
          style={{
            backgroundColor: 'var(--color-sec-bg)',
            borderColor: 'var(--color-border)',
          }}
        >
          {showResetConfirm && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="text-xs text-rose-200">
                <strong className="block text-rose-300">
                  {activeTab === 'school'
                    ? 'School Schedule бастапқы күйіне қайтарылсын ба?'
                    : 'Evening Tutoring Schedule бастапқы күйіне қайтарылсын ба?'}
                </strong>
                <span>
                  Тек осы кесте қалпына келтіріледі. Екінші кесте, әдеттер мен тапсырмалар өзгермейді.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleConfirmResetActiveTab}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500 text-white active:scale-95 cursor-pointer"
                >
                  Иә, қалпына келтіру
                </button>
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
                >
                  Жоқ
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            {/* Reset to Default Schedule */}
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="flex items-center justify-center sm:justify-start gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Default Schedule</span>
            </button>

            {/* Cancel & Save Changes */}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAllChanges}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-[var(--color-accent-primary)] text-[#101923] active:scale-95 shadow-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
