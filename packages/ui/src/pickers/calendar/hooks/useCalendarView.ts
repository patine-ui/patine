import { createContext, useContext } from 'react';

/** What a date that is typed over the calendar asks of it. */
export interface CalendarViewValue {
  /** The day typed last, whose month is shown: a range's end too, where the calendar alone follows its start */
  follow?: Date;
  /** One week is shown instead of the month, while a keyboard takes the room. Left out where it never folds */
  folded?: boolean;
}

export const CalendarViewContext = createContext<CalendarViewValue>({});

export const useCalendarView = () => useContext(CalendarViewContext);
