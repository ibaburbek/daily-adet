import React, { useState, useEffect, useMemo } from 'react';
import { X, Clock, Calendar, AlertTriangle, MapPin, Users, Repeat, Layers, Trash2 } from 'lucide-react';
import { ScheduleItem } from '../types';
import { useApp } from '../context/AppContext';
import { findLessonConflict, getPeriodTimeRange } from '../utils/timetable-data';

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheduleToEdit?: ScheduleItem | null;
  prefillDayOfWeek?: number;
  prefillDate?: string;
  prefillPeriod?: number;
  prefillTimetableType?: 'school' | 'tutoring';
}

const WEEKDAY_OPTIONS = [
  { value: 1, label: 'Дүйсенбі (Monday)' },
  { value: 2, label: 'Сейсенбі (Tuesday)' },
  { value: 3, label: 'Сәрсенбі (Wednesday)' },
  { value: 4, label: 'Бейсенбі (Thursday)' },
  { value: 5, label: 'Жұма (Friday)' },
  { value: 6, label: 'Сенбі (Saturday)' },
  { value: 7, label: 'Жексенбі (Sunday)' },
];

export const ScheduleModal: React.FC<ScheduleModalProps> = ({
  isOpen,
  onClose,
  scheduleToEdit,
  prefillDayOfWeek,
  prefillDate,
  prefillPeriod,
  prefillTimetableType,
}) => {
  const {
    addScheduleItem,
    updateScheduleItem,
    deleteScheduleItem,
    selectedDateStr,
    schoolSlots,
    tutoringSlots,
    schedule,
    showToast,
  } = useApp();

  const [timetableType, setTimetableType] = useState<'school' | 'tutoring'>('school');
  const [startPeriod, setStartPeriod] = useState<number>(1);
  const [endPeriod, setEndPeriod] = useState<number>(1);
  const [useCustomTime, setUseCustomTime] = useState<boolean>(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(prefillDate || selectedDateStr);
  const [startTime, setStartTime] = useState('08:55');
  const [endTime, setEndTime] = useState('09:40');
  const [category, setCategory] = useState('lecture');
  const [notes, setNotes] = useState('');
  const [room, setRoom] = useState('');
  const [groupName, setGroupName] = useState('');
  const [recurringWeekly, setRecurringWeekly] = useState(true);
  const [dayOfWeek, setDayOfWeek] = useState(prefillDayOfWeek || 1);
  const [error, setError] = useState<string | null>(null);

  const activeSlots = timetableType === 'school' ? schoolSlots : tutoringSlots;
  const teachingSlots = useMemo(
    () => activeSlots.filter((s) => !s.isBreak),
    [activeSlots]
  );

  // Sync state when modal opens or props change
  useEffect(() => {
    if (!isOpen) return;

    if (scheduleToEdit) {
      const type =
        scheduleToEdit.timetableType ||
        (scheduleToEdit.category === 'tutoring' ? 'tutoring' : 'school');
      const targetSlots = (type === 'school' ? schoolSlots : tutoringSlots).filter(
        (s) => !s.isBreak
      );
      setTimetableType(type);
      setTitle(scheduleToEdit.title);
      setDate(scheduleToEdit.date);
      setStartTime(scheduleToEdit.startTime);
      setEndTime(scheduleToEdit.endTime);
      setCategory(scheduleToEdit.category || (type === 'tutoring' ? 'tutoring' : 'lecture'));
      setNotes(scheduleToEdit.notes || '');
      setRoom(scheduleToEdit.room || '');
      setGroupName(scheduleToEdit.groupName || '');
      setRecurringWeekly(scheduleToEdit.recurringWeekly !== false);

      const sP = scheduleToEdit.startPeriod ?? targetSlots[0]?.period ?? 1;
      const eP = scheduleToEdit.endPeriod ?? sP;
      setStartPeriod(sP);
      setEndPeriod(eP);

      const hasMatchingSlots =
        targetSlots.some((s) => s.period === sP) && targetSlots.some((s) => s.period === eP);
      setUseCustomTime(!hasMatchingSlots);

      if (typeof scheduleToEdit.dayOfWeek === 'number') {
        setDayOfWeek(scheduleToEdit.dayOfWeek === 0 ? 7 : scheduleToEdit.dayOfWeek);
      } else if (scheduleToEdit.date) {
        const d = new Date(scheduleToEdit.date);
        const jsDay = d.getDay();
        setDayOfWeek(jsDay === 0 ? 7 : jsDay);
      } else {
        setDayOfWeek(1);
      }
    } else {
      const type = prefillTimetableType || 'school';
      const targetSlots = (type === 'school' ? schoolSlots : tutoringSlots).filter(
        (s) => !s.isBreak
      );
      setTimetableType(type);
      setTitle('');
      setDate(prefillDate || selectedDateStr);
      setCategory(type === 'tutoring' ? 'tutoring' : 'lecture');
      setNotes('');
      setRoom('');
      setGroupName('');
      setRecurringWeekly(true);
      setUseCustomTime(false);

      const initialSlot =
        typeof prefillPeriod === 'number'
          ? targetSlots.find((s) => s.period === prefillPeriod) || targetSlots[0]
          : targetSlots[0];

      const p = initialSlot?.period ?? 1;
      setStartPeriod(p);
      setEndPeriod(p);
      setStartTime(initialSlot?.startTime || '08:55');
      setEndTime(initialSlot?.endTime || '09:40');

      if (prefillDayOfWeek) {
        setDayOfWeek(prefillDayOfWeek);
      } else {
        const d = new Date(prefillDate || selectedDateStr);
        const jsDay = d.getDay();
        setDayOfWeek(jsDay === 0 ? 7 : jsDay);
      }
    }
    setError(null);
  }, [
    isOpen,
    scheduleToEdit,
    prefillDayOfWeek,
    prefillDate,
    prefillPeriod,
    prefillTimetableType,
    selectedDateStr,
    schoolSlots,
    tutoringSlots,
  ]);

  // Keep endPeriod valid and sync times from dynamic slots
  const endPeriodOptions = useMemo(() => {
    const sIdx = teachingSlots.findIndex((s) => s.period === startPeriod);
    if (sIdx === -1) return teachingSlots;
    return teachingSlots.slice(sIdx);
  }, [teachingSlots, startPeriod]);

  const spanCount = useMemo(() => {
    const sIdx = teachingSlots.findIndex((s) => s.period === startPeriod);
    const eIdx = teachingSlots.findIndex((s) => s.period === endPeriod);
    if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) return 1;
    return eIdx - sIdx + 1;
  }, [teachingSlots, startPeriod, endPeriod]);

  if (!isOpen) return null;

  const availableDays =
    timetableType === 'school' ? WEEKDAY_OPTIONS.slice(0, 5) : WEEKDAY_OPTIONS;

  const handleTypeChange = (type: 'school' | 'tutoring') => {
    setTimetableType(type);
    setError(null);
    const nextSlots = (type === 'school' ? schoolSlots : tutoringSlots).filter(
      (s) => !s.isBreak
    );
    const first = nextSlots[0];
    if (first) {
      setStartPeriod(first.period);
      setEndPeriod(first.period);
      setStartTime(first.startTime);
      setEndTime(first.endTime);
    }
    if (type === 'school' && dayOfWeek > 5) {
      setDayOfWeek(1);
    }
    if (!scheduleToEdit) {
      setCategory(type === 'tutoring' ? 'tutoring' : 'lecture');
    }
  };

  const handleStartPeriodChange = (newStart: number) => {
    setStartPeriod(newStart);
    setError(null);
    const sIdx = teachingSlots.findIndex((s) => s.period === newStart);
    const eIdx = teachingSlots.findIndex((s) => s.period === endPeriod);
    const resolvedEnd = eIdx < sIdx ? newStart : endPeriod;
    if (eIdx < sIdx) {
      setEndPeriod(newStart);
    }
    if (!useCustomTime) {
      const range = getPeriodTimeRange(activeSlots, newStart, resolvedEnd);
      if (range) {
        setStartTime(range.startTime);
        setEndTime(range.endTime);
      }
    }
  };

  const handleEndPeriodChange = (newEnd: number) => {
    setEndPeriod(newEnd);
    setError(null);
    if (!useCustomTime) {
      const range = getPeriodTimeRange(activeSlots, startPeriod, newEnd);
      if (range) {
        setStartTime(range.startTime);
        setEndTime(range.endTime);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Сабақ немесе әрекет атауын жазыңыз.');
      return;
    }

    const finalTimes = !useCustomTime
      ? getPeriodTimeRange(activeSlots, startPeriod, endPeriod) || { startTime, endTime }
      : { startTime, endTime };

    if (finalTimes.startTime >= finalTimes.endTime) {
      setError('Аяқталу уақыты басталу уақытынан кеш болуы керек.');
      return;
    }

    // Overlap check
    const conflict = findLessonConflict(
      {
        id: scheduleToEdit?.id,
        dayOfWeek,
        startPeriod,
        endPeriod,
        timetableType,
      },
      schedule,
      activeSlots
    );

    if (conflict) {
      const dayLabel =
        WEEKDAY_OPTIONS.find((d) => d.value === dayOfWeek)?.label || `Day ${dayOfWeek}`;
      const cStart = conflict.startPeriod ?? '?';
      const cEnd = conflict.endPeriod ?? cStart;
      const periodText = cStart === cEnd ? `${cStart}-сабақ` : `${cStart}–${cEnd} сабақтар`;
      setError(
        `Уақыт қабаттасуы! ${dayLabel} күні ${periodText} аралығында «${conflict.title}${
          conflict.groupName ? ` (${conflict.groupName})` : ''
        }» сабағы бар.`
      );
      return;
    }

    const payload: Omit<ScheduleItem, 'id'> = {
      title: title.trim(),
      date,
      startTime: finalTimes.startTime,
      endTime: finalTimes.endTime,
      category,
      notes: notes.trim() || undefined,
      room: room.trim() || undefined,
      groupName: groupName.trim() || undefined,
      recurringWeekly,
      dayOfWeek,
      startPeriod,
      endPeriod,
      timetableType,
      completed: scheduleToEdit?.completed ?? false,
    };

    if (scheduleToEdit) {
      updateScheduleItem(scheduleToEdit.id, payload);
      showToast(`«${payload.title}» жаңартылды`, 'Кесте');
    } else {
      addScheduleItem(payload);
      showToast(`«${payload.title}» кестеге қосылды`, 'Кесте');
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div
        className="w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden animate-pop my-auto"
        style={{
          backgroundColor: 'var(--color-card-bg)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div>
            <h3 className="text-base font-bold text-[var(--color-text-primary)]">
              {scheduleToEdit ? 'Сабақты өңдеу' : 'Жаңа сабақ қосу'}
            </h3>
            <p className="text-[11px] text-[var(--color-text-muted)]">
              Сабақ ұзақтығын таңдасаңыз, торда тігінен бірігеді
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Timetable Type Switcher */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--color-text-primary)] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[var(--color-accent-primary)]" />
              Кесте түрі (Timetable Type)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange('school')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  timetableType === 'school'
                    ? 'bg-[var(--color-accent-primary)] text-[#101923] border-[var(--color-accent-primary)] shadow-sm'
                    : 'bg-[var(--color-sec-bg)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:border-[var(--color-accent-primary)]/40'
                }`}
              >
                🏫 Мектеп кестесі
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('tutoring')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  timetableType === 'tutoring'
                    ? 'bg-[var(--color-accent-primary)] text-[#101923] border-[var(--color-accent-primary)] shadow-sm'
                    : 'bg-[var(--color-sec-bg)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:border-[var(--color-accent-primary)]/40'
                }`}
              >
                🌙 Репетиторлық
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--color-text-primary)]">
              Сабақ немесе пән атауы *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Мысалы: Math, CS, Algebra..."
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-[var(--color-accent-primary)]"
              style={{
                backgroundColor: 'var(--color-sec-bg)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
              autoFocus
            />
          </div>

          {/* Dynamic Start & End Period Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[var(--color-text-primary)] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--color-accent-primary)]" />
                Сабақ периоды (Start — End Period)
              </label>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-accent-primary)]/15 text-[var(--color-accent-primary)] border border-[var(--color-accent-primary)]/30">
                {spanCount > 1 ? `⚡ ${spanCount} жол бірігеді` : '1 ұяшық'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[10px] text-[var(--color-text-muted)] block">
                  Басталуы (Start Period)
                </span>
                <select
                  value={startPeriod}
                  onChange={(e) => handleStartPeriodChange(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs font-medium outline-none"
                  style={{
                    backgroundColor: 'var(--color-sec-bg)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {teachingSlots.map((slot) => (
                    <option key={slot.id} value={slot.period}>
                      {slot.period}-сабақ ({slot.startTime}–{slot.endTime})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-[var(--color-text-muted)] block">
                  Аяқталуы (End Period)
                </span>
                <select
                  value={endPeriod}
                  onChange={(e) => handleEndPeriodChange(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs font-medium outline-none"
                  style={{
                    backgroundColor: 'var(--color-sec-bg)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {endPeriodOptions.map((slot) => (
                    <option key={slot.id} value={slot.period}>
                      {slot.period}-сабақ ({slot.startTime}–{slot.endTime})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Group and Classroom */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--color-text-primary)] flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[var(--color-accent-primary)]" />
                Сынып / Топ / Оқушы
              </label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="10A, 10C, Idil, 5..."
                className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                style={{
                  backgroundColor: 'var(--color-sec-bg)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--color-text-primary)] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[var(--color-accent-primary)]" />
                Кабинет / Аудитория
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="B12, Comp Lab, Zoom..."
                className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                style={{
                  backgroundColor: 'var(--color-sec-bg)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>
          </div>

          {/* Weekday & Category */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--color-text-primary)] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[var(--color-accent-primary)]" />
                Апта күні (Day)
              </label>
              <select
                value={dayOfWeek}
                onChange={(e) => {
                  setDayOfWeek(Number(e.target.value));
                  setError(null);
                }}
                className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                style={{
                  backgroundColor: 'var(--color-sec-bg)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                {availableDays.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--color-text-primary)]">
                Сабақ түрі / Формат
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                style={{
                  backgroundColor: 'var(--color-sec-bg)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <option value="lecture">Дәріс (Lecture)</option>
                <option value="practice">Практика (Practice)</option>
                <option value="lab">Зертхана (Lab)</option>
                <option value="tutoring">Жеке сабақ / Репетитор</option>
                <option value="seminar">Семинар</option>
                <option value="work">Мәжіліс / Жұмыс</option>
                <option value="other">Басқа</option>
              </select>
            </div>
          </div>

          {/* Recurring weekly toggle */}
          <label
            className="flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer select-none"
            style={{
              backgroundColor: 'var(--color-sec-bg)',
              borderColor: 'var(--color-border)',
            }}
          >
            <input
              type="checkbox"
              checked={recurringWeekly}
              onChange={(e) => setRecurringWeekly(e.target.checked)}
              className="w-4 h-4 rounded accent-[var(--color-accent-primary)]"
            />
            <div className="text-xs">
              <span className="font-semibold text-[var(--color-text-primary)] flex items-center gap-1">
                <Repeat className="w-3.5 h-3.5 text-[var(--color-accent-primary)]" />
                Апта сайын қайталанады
              </span>
              <span className="text-[10px] text-[var(--color-text-muted)] block">
                Кестеде аптаның осы күні тұрақты түрде көрсетіледі
              </span>
            </div>
          </label>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--color-text-primary)]">
              Сипаттама / Ескертпе (міндетті емес)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Тақырып, сілтеме немесе қосымша ақпарат..."
              className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none transition-colors focus:border-[var(--color-accent-primary)] resize-none"
              style={{
                backgroundColor: 'var(--color-sec-bg)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-between gap-2">
            {scheduleToEdit ? (
              <button
                type="button"
                onClick={() => {
                  deleteScheduleItem(scheduleToEdit.id);
                  showToast(`«${scheduleToEdit.title}» өшірілді`, 'Кесте');
                  onClose();
                }}
                className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Өшіру</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
              >
                Болдырмау
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-[var(--color-accent-primary)] text-[#101923] active:scale-95 shadow-sm cursor-pointer"
              >
                {scheduleToEdit ? 'Өзгерісті сақтау' : 'Сабақты кестеге қосу'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
