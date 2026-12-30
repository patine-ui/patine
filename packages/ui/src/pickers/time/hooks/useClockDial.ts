import { useMemo, useRef, useState } from 'react';
import type { GestureResponderEvent, GestureResponderHandlers } from 'react-native';
import { PanResponder } from 'react-native';

import type { SpringShape } from '@/core/animation/animation.types';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { getDayPeriods } from '@/core/utils/date.utils';
import { toLatinDigits, toLocaleDigits } from '@/core/utils/digits.utils';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { CLOCK_MODE, DIAL_SIZE, TIME_FORMAT } from '@/pickers/time/time.constants';
import type { ClockMode, TimeOptions, TimeParts } from '@/pickers/time/time.types';
import {
  buildTime,
  clampTimeOfDay,
  formatTimeValue,
  getDialAngle,
  getDialHand,
  getDialNumbers,
  getTimeBounds,
  getTimeParts,
  is12HourFormat,
  parseTypedTime,
  pickDialHour,
  pickDialMinute,
  timeDigits,
} from '@/pickers/time/time.utils';
import { useDialHand } from './useDialHand';

/**
 * A clock dial's state: hours or minutes, dial or keyboard, the numbers and hand to draw, and the drag, tap, typing, AM/PM and
 * screen-reader handlers.
 */
export const useClockDial = (
  date: Date,
  onValueChange: (date: Date) => void,
  options: TimeOptions,
  spring: SpringShape,
  inputOnly = false
) => {
  const { giveTick } = useFeedback();
  const { format = TIME_FORMAT.auto, locale, minuteInterval = 1, minTime, maxTime, padHours, dayPeriodLabels } = options;
  const [mode, setMode] = useState<ClockMode>(CLOCK_MODE.hour);
  const [typing, setTyping] = useState(inputOnly);
  const [wasInputOnly, setWasInputOnly] = useState(inputOnly);
  // Switching `display` between 'dial' and 'input' on a mounted picker moves it to the fields or back to the dial.
  if (inputOnly !== wasInputOnly) {
    setWasInputOnly(inputOnly);
    setTyping(inputOnly);
  }
  const [draft, setDraft] = useState<{ mode: ClockMode; text: string } | null>(null);
  const dragging = useRef(false);
  const is12 = is12HourFormat(format, locale);
  const periods = useMemo(() => dayPeriodLabels ?? getDayPeriods(locale), [dayPeriodLabels, locale]);
  const bounds = getTimeBounds(minTime, maxTime);
  const parts = getTimeParts(date, minuteInterval, 1);
  const isPM = parts.hours >= 12;
  const pad = padHours ?? !is12;

  const set = (patch: Partial<TimeParts>) => onValueChange(clampTimeOfDay(buildTime(date, parts, patch, false), bounds, false));

  const now = buildTime(date, parts, {}, false).getTime();
  /** The last time the hand was over, so each one ticks once however many moves it takes to cross it. */
  const passed = useRef(now);
  const pickAt = (x: number, y: number) => {
    const dx = x - DIAL_SIZE / 2;
    const dy = y - DIAL_SIZE / 2;
    const angle = getDialAngle(dx, dy);
    const next = buildTime(
      date,
      parts,
      mode === CLOCK_MODE.hour
        ? { hours: pickDialHour(angle, Math.hypot(dx, dy), is12, isPM) }
        : { minutes: pickDialMinute(angle, minuteInterval) },
      false
    );
    const landed = clampTimeOfDay(next, bounds, false);
    if (landed.getTime() !== passed.current) {
      passed.current = landed.getTime();
      const { hours, minutes } = getTimeParts(landed, minuteInterval, 1);
      const turn = is12 ? 12 : 24;
      giveTick(mode === CLOCK_MODE.hour ? (hours % turn) / turn : minutes / 60);
    }
    if (next.getTime() !== now) onValueChange(landed);
  };
  // Lifting the finger after choosing the hour moves on to the minutes.
  const finish = () => {
    dragging.current = false;
    if (mode === CLOCK_MODE.hour) setMode(CLOCK_MODE.minute);
  };
  // The responder is created once, so it calls the latest handlers, and reads touches against where the dial was on the page.
  const latest = useRef({ pickAt, finish, now });
  latest.current = { pickAt, finish, now };
  // Touches in a zoomed region of a web page come in screen pixels; the dial's size is in its own.
  const origin = useRef({ x: 0, y: 0, scale: 1 });
  const pick = (e: GestureResponderEvent) =>
    latest.current.pickAt(
      (e.nativeEvent.pageX - origin.current.x) * origin.current.scale,
      (e.nativeEvent.pageY - origin.current.y) * origin.current.scale
    );
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { pageX, pageY, locationX, locationY } = e.nativeEvent;
        origin.current = { x: pageX - locationX, y: pageY - locationY, scale: toLayoutScale(e.currentTarget) };
        dragging.current = false;
        passed.current = latest.current.now;
        pick(e);
      },
      onPanResponderMove: (e) => {
        dragging.current = true;
        pick(e);
      },
      onPanResponderRelease: () => latest.current.finish(),
    })
  ).current;
  const hand = getDialHand(mode, parts.hours, parts.minutes, is12);
  const handStyle = useDialHand(hand.angle, dragging, spring);
  const panHandlers: GestureResponderHandlers = pan.panHandlers;
  const hourLabel = is12 ? timeDigits(parts.hours % 12 || 12, false, locale) : timeDigits(parts.hours, pad, locale);
  const minuteLabel = timeDigits(parts.minutes, true, locale);

  return {
    mode,
    setMode,
    is12,
    isPM,
    periods,
    selected: mode === CLOCK_MODE.hour ? parts.hours : parts.minutes,
    hourLabel,
    minuteLabel,
    valueText: formatTimeValue(date, { format, locale }),
    numbers: getDialNumbers({ mode, hours: parts.hours, is12, padHours: pad, bounds, locale }),
    handRadius: hand.radius,
    handStyle,
    typing,
    toggleTyping: () => {
      setTyping(!typing);
      setDraft(null);
    },
    /** What a typed field shows: the text being typed into it, else the time. */
    fieldText: (field: ClockMode) => (draft?.mode === field ? draft.text : field === CLOCK_MODE.hour ? hourLabel : minuteLabel),
    type: (field: ClockMode, text: string) => {
      setDraft({ mode: field, text: toLocaleDigits(toLatinDigits(text), locale) });
      const patch = parseTypedTime(field, text, is12, isPM, minuteInterval);
      if (patch) set(patch);
    },
    endTyping: () => setDraft(null),
    panHandlers,
    selectPeriod: (pm: boolean) => {
      if (pm !== isPM) set({ hours: (parts.hours + 12) % 24 });
    },
    step: (direction: 1 | -1) =>
      mode === CLOCK_MODE.hour
        ? set({ hours: (parts.hours + direction + 24) % 24 })
        : set({ minutes: (parts.minutes + direction * minuteInterval + 60) % 60 }),
  };
};
