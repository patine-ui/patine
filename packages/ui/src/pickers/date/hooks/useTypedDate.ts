import { useRef, useState } from 'react';

import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useLabels } from '@/core/theme/ThemeProvider';
import { TYPED_STATE } from '@/pickers/date/date.constants';
import type { DateDraft, TypedDateOptions, TypedReading } from '@/pickers/date/date.types';
import {
  afterPress,
  getEnds,
  getOpenPart,
  getPartAt,
  isSameTyped,
  readDate,
  readTyped,
  splitRange,
  typeDate,
  writeDate,
} from '@/pickers/date/typed.utils';

interface Typing {
  /** What each input holds; one that isn't written in yet shows the date itself */
  texts: [string?, string?];
  /** The last good date typed or picked, for the calendar */
  draft?: DateDraft;
  /** The day the calendar turns to: a range's end while the end is typed */
  follow?: Date;
  problem?: string;
  /** The part of the date still being changed: `problem` waits until the caret leaves it */
  part?: number;
}

export interface Note {
  text: string;
  /** An error only where there was no date to go back to */
  wrong: boolean;
  /** Gone once the value changes */
  value: DateDraft | undefined;
}

const UNTOUCHED: Typing = { texts: [] };

/**
 * The date, or a range's two, as text while it is typed: nothing is confirmed until `commit` or `leave`, and what can't be a date never
 * takes the place of the one there was. The calendar follows `draft`, and a day pressed in it wins over the text (`pick`).
 */
export const useTypedDate = ({ value, clearable = false, onCommit, ...rules }: TypedDateOptions) => {
  const { giveTick } = useFeedback();
  const words = useLabels().dateField;
  const { locale, range, minDate, maxDate } = rules;
  const [typing, setTyping] = useState<Typing>(UNTOUCHED);
  const goToEnd = useRef<(() => void) | null>(null);
  const [note, setNote] = useState<Note | null>(null);

  const draft = typing.draft === undefined ? value : typing.draft;
  const shown = getEnds(draft);
  const getTexts = (texts: Typing['texts']): [string, string] => [
    texts[0] ?? writeDate(shown[0], locale),
    texts[1] ?? writeDate(shown[1], locale),
  ];
  const texts = getTexts(typing.texts);
  const touched = typing.texts.some((text) => text !== undefined);
  const picked = shown[0] && (!range || shown[1]);
  const untouched: TypedReading = {
    state: picked || !shown[0] ? TYPED_STATE.value : TYPED_STATE.partial,
    value: picked ? draft : undefined,
  };
  const reading: TypedReading = touched ? readTyped(texts, rules, words) : untouched;

  /** Why the texts aren't a date to confirm. Nothing for a range that only lacks one end */
  const getWhyNot = () => {
    const partial = texts.find((text) => text && readDate(text, locale).state === 'partial');
    return reading.problem ?? (partial && words.invalid.replace('{text}', () => partial));
  };

  /** Forgets what was typed and picked: the date there was is back. */
  const forget = () => setTyping(UNTOUCHED);
  const cancel = () => {
    forget();
    setNote(null);
  };

  /** True once a start is whole, so the caret can go on to the end. */
  const change = (at: 0 | 1, next: string): boolean => {
    setNote(null);
    const pasted = range ? splitRange(next, locale, { minDate, maxDate }) : null;
    const text = typeDate(texts[at], next, locale, typing.texts[at] === undefined);
    const nextTexts: Typing['texts'] = pasted ?? (at ? [typing.texts[0], text] : [text, typing.texts[1]]);
    const written = getTexts(nextTexts);
    const day = readDate(written[at], locale, { minDate, maxDate });
    const whole = day.state === 'date' && !day.short;
    const [, end] = shown;
    // A start moved past the end starts the range again, as a press on that day does.
    const restarts = range && !pasted && at === 0 && whole && end && nextTexts[1] === undefined && day.date > end;
    if (restarts) written[1] = '';
    const read = readTyped(written, rules, words);
    const good = whole && !read.short && read.value !== undefined && read.state !== TYPED_STATE.problem;
    if (good && !isSameTyped(read.value, draft)) giveTick();
    setTyping({
      texts: nextTexts,
      draft: good ? read.value : typing.draft,
      follow: good ? (pasted ? (getEnds(read.value)[1] ?? undefined) : day.date) : typing.follow,
      problem: read.short ? undefined : read.problem,
      part: pasted ? undefined : getOpenPart(texts[at], text, locale),
    });
    return range && !pasted && at === 0 && good && next.length > texts[0].length;
  };

  /** The part being changed is left, so what is wrong with it can be said. */
  const settle = () => setTyping((now) => (now.part === undefined ? now : { ...now, part: undefined }));

  const moveCaret = (at: 0 | 1, caret: number) => {
    if (typing.part !== undefined && getPartAt(texts[at], caret) !== typing.part) settle();
  };

  const confirm = (next: DateDraft) => {
    cancel();
    if (!isSameTyped(next, value)) onCommit(next);
  };

  /** Confirms the date; false, and says why, when there isn't one to confirm. */
  const commit = (): boolean => {
    if (reading.state === TYPED_STATE.value) {
      if (reading.value) confirm(reading.value);
      return true;
    }
    if (reading.state === TYPED_STATE.empty) {
      if (clearable) confirm(null);
      else cancel();
      return clearable;
    }
    const whyNot = getWhyNot();
    // Only the end is missing: the caret goes there instead of a word on it.
    if (range && !whyNot && texts[0]) goToEnd.current?.();
    else setTyping({ ...typing, problem: whyNot ?? words.half, part: undefined });
    return false;
  };

  /** The field is left: a good date is confirmed, and anything else gives the last one back, with a word on why. */
  const leave = () => {
    if (!touched && typing.draft === undefined) return;
    if (reading.state === TYPED_STATE.value && touched) {
      if (reading.value) confirm(reading.value);
      return;
    }
    if (reading.state === TYPED_STATE.empty && clearable) return confirm(null);
    cancel();
    const text = touched && (getWhyNot() ?? (texts.some(Boolean) ? words.half : undefined));
    if (text) afterPress(() => setNote({ text, wrong: !getEnds(value)[0], value }));
  };

  /** A day pressed in the calendar. */
  const pick = (next: DateDraft) => {
    setNote(null);
    setTyping({ texts: [], draft: next });
  };

  const said = note && isSameTyped(note.value, value) ? note : null;
  return {
    texts,
    /** Which inputs were written in: going back into one keeps its caret, and any other is selected whole */
    edited: [typing.texts[0] !== undefined, typing.texts[1] !== undefined] as const,
    touched,
    draft,
    follow: typing.follow,
    /** There is something to confirm, so Done isn't dimmed */
    ready: reading.value ? reading.state === TYPED_STATE.value : reading.state === TYPED_STATE.empty && clearable,
    /** What is wrong with the text, while it is typed */
    problem: typing.part === undefined ? typing.problem : undefined,
    /** What was wrong with it, once it was left */
    note: said,
    change,
    settle,
    moveCaret,
    /** Puts the caret in a range's end; set by the line that is typed in */
    goToEnd,
    commit,
    leave,
    cancel,
    /** As `cancel`, and what is said of a text that was left stays */
    forget,
    pick,
  };
};

export type TypedDateState = ReturnType<typeof useTypedDate>;
