---
name: app-states-and-copy
description: Design what a screen shows when there is no perfect data, and write the words in an interface. Use when building any screen that loads, can be empty, can fail or can be offline, when adding skeletons, spinners, empty states, errors, toasts, undo or optimistic updates, or when writing or fixing buttons, titles, errors, confirmations, onboarding or notifications. Gives the states, their timing, words to use and a checklist.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Every state, in plain words

A screen full of good data is only one of its states. People meet the others on their first day and on their worst.

## The seven others

| State | Show | Never |
| --- | --- | --- |
| **Loading, first time** | The page's shape: title and real controls at once, skeletons for the rest | A spinner alone in the middle |
| **Refreshing** | The old content, with a small sign that it's updating | Skeletons over things they were reading |
| **Empty, new** | What will be here, and the one button that starts it | "No data" |
| **Nothing found** | What they searched for, and a way to clear it | The same text as empty |
| **Failed** | What didn't work, whether anything was lost, a retry | An error code alone, or a blank page |
| **Offline** | What was saved, how old it is, what will be sent later | Blocking what still works |
| **Partly there** | What came, and a retry in the part that didn't | Failing the whole page for one part |

And one more: **done**. An empty inbox after work is a reward, not an error.

Model it as one value, so two states can't be on at once:

```tsx
// Wrong: loading, failed and empty can all be true
const [isLoading, setLoading] = useState(false);
const [error, setError] = useState(null);

// Right
type State = { is: 'loading' } | { is: 'failed'; retry: () => void } | { is: 'ready'; trips: Trip[] };
```

## Timing

| It takes | Show |
| --- | --- |
| under 0.1 s | Nothing. It feels instant |
| under 1 s | Nothing, or just the pressed button. A skeleton that flashes is worse than a pause |
| 1 to 10 s | Skeleton or busy button |
| over 10 s | How far it is, what it's doing, a way to cancel, and leave to do something else |

- Wait about 300 ms before showing a skeleton, and then keep it at least 500 ms.
- A skeleton has the **shape and height** of what's coming, so nothing jumps. Three to five rows are enough.
- **Show it as done at once** when it almost always works and can be taken back: a like, a rename, a sent message. If it fails, put it back and say so by the thing itself. Never for payments.

## Undo or ask?

- Can be taken back: **do it, and offer Undo** for 5 seconds or more. Don't ask.
- Can't be taken back: ask, and name it. The title is the question, the button is the answer:

| Wrong | Right |
| --- | --- |
| Are you sure? | Delete "Kyoto on foot"? |
| This action cannot be undone. | Its 48 photos go too. You can't get them back. |
| [No] [Yes] | [Keep it] [Delete trip] |

## Words

- **Say what it does for them**, in words they'd use. Read it aloud: would you say this to a person?
- The most important word first. One idea a sentence. Under 12 words in a title.
- **Buttons are verbs with their thing**: "Save trip", "Send code". Not "OK", "Submit", "Click here".
- One name for each thing, everywhere. If it's a trip, it's never a journey or an itinerary.
- "You" for the person. "We" only when a company really does something.
- Sentence case. No exclamation marks, no "Oops", no "please" where nothing is asked, no "successfully".
- Numbers as figures: "3 trips". Zero and one have their own words: "No trips", "1 trip".
- Leave room: German is often a third longer. Never build a sentence from pieces; translators need the whole.

## Errors in words

What happened, what is safe, what to do. In that order, and leave out what they can't use.

| Wrong | Right |
| --- | --- |
| Something went wrong | Your trips did not load. Check the connection. |
| Error 402: payment_failed | Your bank refused the card. Nothing was charged. |
| Invalid session | You were signed out. Sign in to go on: your draft is saved. |

Never blame, and never promise what you don't know. "Nothing was charged" has to be true.

## Toasts

For something that is done and needs no answer: "Link copied". Not for errors that need fixing, not for anything they have to read, and not for a change they can see anyway. One at a time.

## Check your own work

- [ ] Make each state happen: slow network, no network, a 500, zero items, one item, 500 items, a search with no result. Look at each.
- [ ] Nothing jumps when the content arrives.
- [ ] Every failure has a way on that isn't "restart the app".
- [ ] Cover the rest of the screen: does each button still say what it does?
- [ ] Every claim is true: saved, sent, charged, safe.
- [ ] Count the different words for the same thing. There is one.

## With Patine

`Skeleton`, `EmptyState`, `Alert` with an `action`, `toast` with Undo, `AlertDialog` with `confirmLabel`, and `Button status`. `get_recipe` "list" has a screen with loading, failed, empty and nothing found.

## Sources

[Response times](https://www.nngroup.com/articles/response-times-3-important-limits/) · [WCAG 2.2: status messages](https://www.w3.org/TR/WCAG22/#status-messages) · [Apple: Writing](https://developer.apple.com/design/human-interface-guidelines/writing) · [Apple: Loading](https://developer.apple.com/design/human-interface-guidelines/loading)
