import { useMemo, useState } from 'react';

export function useCalendarMonth({ initialDate = new Date() } = {}) {
  const [viewMonth, setViewMonth] = useState(initialDate);

  const scheduleApiParams = useMemo(() => {
    const firstDay = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
    const lastDay = new Date(
      viewMonth.getFullYear(),
      viewMonth.getMonth() + 1,
      0,
    );
    // 달력에 함께 보이는 앞뒤 달 날짜의 일정까지 조회
    firstDay.setDate(1 - firstDay.getDay());
    lastDay.setDate(lastDay.getDate() + 6 - lastDay.getDay());

    return { from: firstDay, to: lastDay };
  }, [viewMonth]);

  return {
    viewMonth,
    setViewMonth,
    scheduleApiParams,
  };
}
