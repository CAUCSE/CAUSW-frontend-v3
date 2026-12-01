'use client';

import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react';

import { Calendar, Checkbox } from '@causw/cds';

import {
  CALENDAR_EVENTS_TYPE_MAP,
  type CalendarScheduleParams,
  getCalendarScheduleColor,
  transformToCalendarEvents,
  useCalendarMonth,
  useCalendarSchedules,
} from '@/entities/calendar';

import { useLocalStorage } from '@/shared/hooks';
import { QueryErrorBoundary } from '@/shared/ui';
import { getScrollContainer } from '@/shared/utils';

import { dateKey, schedulesOnDate } from '../model/schedule';

import { CalendarScheduleDialog } from './CalendarScheduleDialog';

const CATEGORIES = [
  'ACADEMIC',
  'DEPARTMENT',
  'CCSSAA',
  'STUDENT_COUNCIL',
  'HOLIDAY',
  'CEREMONY',
] as const;

type CalendarReturnState = {
  userId: string;
  month: string;
  scrollTop: number;
};

export function HomeCalendar({
  userId,
  headerAction,
  banner,
}: {
  userId: string;
  headerAction: ReactNode;
  banner: ReactNode;
}) {
  const { viewMonth, setViewMonth, scheduleApiParams } = useCalendarMonth({
    includeAdjacentDays: true,
  });
  const [selectedCategories, setSelectedCategories] = useLocalStorage<string[]>(
    `calendar-categories:${userId}`,
    [],
    {
      initializeWithValue: false,
      deserializer: (raw) => {
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed)
          ? parsed.filter((value): value is string =>
              CATEGORIES.some((type) => type === value),
            )
          : [];
      },
    },
  );
  const scrollToRestore = useRef<number | null>(null);

  useEffect(() => {
    const { homeCalendarReturn, ...historyState } = (window.history.state ??
      {}) as { homeCalendarReturn?: CalendarReturnState };
    if (!homeCalendarReturn) return;

    window.history.replaceState(historyState, '');
    if (homeCalendarReturn.userId !== userId) return;

    scrollToRestore.current = homeCalendarReturn.scrollTop;
    setViewMonth(new Date(`${homeCalendarReturn.month}T00:00:00`));
  }, [setViewMonth, userId]);

  function saveReturnState() {
    const homeCalendarReturn: CalendarReturnState = {
      userId,
      month: dateKey(viewMonth),
      scrollTop: getScrollContainer()?.scrollTop ?? 0,
    };
    window.history.replaceState(
      { ...window.history.state, homeCalendarReturn },
      '',
    );
  }

  return (
    <>
      <div className="z-sticky tablet:static sticky top-0 bg-white">
        <Calendar.Nav
          month={viewMonth}
          onMonthChange={setViewMonth}
          headerAction={
            <div className="tablet:hidden -mr-2.5 flex h-7 items-center">
              {headerAction}
            </div>
          }
        />
      </div>

      {banner}

      <QueryErrorBoundary
        resetKeys={[viewMonth]}
        fallbackMessage="일정을 불러오지 못했어요"
      >
        <HomeCalendarGrid
          key={[dateKey(viewMonth), ...selectedCategories].join(':')}
          month={viewMonth}
          params={scheduleApiParams}
          selectedCategories={selectedCategories}
          scrollToRestore={scrollToRestore}
          onNavigate={saveReturnState}
        />
      </QueryErrorBoundary>

      <fieldset className="tablet:grid-cols-3 grid min-w-0 grid-cols-2 gap-x-8 gap-y-2 border-b-[0.75rem] border-gray-100 px-6 py-4">
        <legend className="sr-only">일정 카테고리 필터</legend>
        {CATEGORIES.map((type) => (
          <Checkbox
            key={type}
            checked={selectedCategories.includes(type)}
            onCheckedChange={(checked) =>
              setSelectedCategories((current) =>
                checked
                  ? [...current, type]
                  : current.filter((item) => item !== type),
              )
            }
            className="rounded-xs outline-blue-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 [&>span:first-of-type]:size-4"
          >
            <Checkbox.Indicator />
            <Calendar.CategoryDot color={getCalendarScheduleColor({ type })} />
            <Checkbox.Label typography="body-14-medium" textColor="gray-500">
              {CALENDAR_EVENTS_TYPE_MAP[type]}
            </Checkbox.Label>
          </Checkbox>
        ))}
      </fieldset>
    </>
  );
}

function HomeCalendarGrid({
  month,
  params,
  selectedCategories,
  scrollToRestore,
  onNavigate,
}: {
  month: Date;
  params: CalendarScheduleParams;
  selectedCategories: string[];
  scrollToRestore: RefObject<number | null>;
  onNavigate: () => void;
}) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const { data: schedules = [], isPending } = useCalendarSchedules(params);
  const visibleSchedules = selectedCategories.length
    ? schedules.filter(({ type }) => selectedCategories.includes(type))
    : schedules;
  const selectedItems = selectedDate
    ? schedulesOnDate(visibleSchedules, selectedDate)
    : [];

  useEffect(() => {
    if (isPending || scrollToRestore.current === null) return;

    const frame = requestAnimationFrame(() => {
      const container = getScrollContainer();
      if (container && scrollToRestore.current !== null) {
        container.scrollTop = scrollToRestore.current;
      }
      scrollToRestore.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [isPending, month, scrollToRestore]);

  return (
    <>
      <section aria-label="월간 일정" aria-busy={isPending}>
        <Calendar
          hideHeader
          month={month}
          events={transformToCalendarEvents(visibleSchedules)}
          onOpenDateEvents={(date, trigger) => {
            triggerRef.current = trigger;
            setSelectedDate(date);
          }}
          className="min-w-0 md:min-w-0"
        />
      </section>
      <CalendarScheduleDialog
        date={selectedDate}
        items={selectedItems}
        onClose={() => setSelectedDate(null)}
        triggerRef={triggerRef}
        onNavigate={onNavigate}
      />
    </>
  );
}
