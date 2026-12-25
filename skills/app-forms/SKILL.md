---
name: app-forms
description: Design and build forms that people finish, in React Native, Expo and on the web. Use when making or fixing a form, sign-up, sign-in, checkout, search, filter or settings input, or when working on validation, error messages, keyboards, autofill, one-time codes or multi-step flows. Gives what to ask, which control and keyboard to use, when to show errors, how saving behaves, and a checklist.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Forms people finish

Every field costs people. The best fix for a form is a field less.

## Ask less

- For each field: what breaks without it? Nothing: leave it out, or ask later, when it's needed.
- Fill in what you know: country from the locale, today's date, what they chose last time. Never ask twice for the same thing in one flow (WCAG 3.3.7).
- One name field, not first and last. One phone field, not three. Accept spaces, dashes and any case, and clean them up yourself.
- Most fields are required, so mark the others: "Notes (optional)".

## The right control

| Answer | Control |
| --- | --- |
| Yes or no, works at once | Switch |
| Yes or no, sent with the form | Checkbox |
| One of 2 to 5 | Radio buttons or segments, all in view |
| One of 6 to 15 | Select |
| One of many | Search with suggestions |
| Several | Checkboxes or chips |
| A small number | Stepper, which can also be typed in |
| A near date | Calendar |
| A birthday | Typed, or wheels: nobody pages back 40 years |
| About how much | Slider, with its value shown |

## The right keyboard, and autofill

| Field | `keyboardType` | `autoComplete` |
| --- | --- | --- |
| Email | `email-address`, with `autoCapitalize="none"` | `email` |
| Phone | `phone-pad` | `tel` |
| Code from a message | `number-pad` | `one-time-code` (iOS, web), `sms-otp` (Android) |
| Amount | `decimal-pad` | |
| Password, signing in | | `current-password` |
| Password, new | | `new-password` |
| Name | `autoCapitalize="words"` | `name` |

- Always let people **paste**, above all passwords and codes. A code of six digits is one field to the phone, however it's drawn.
- A button shows the password. No second field to repeat it.
- The keyboard's return key goes to the next field, and sends from the last (`returnKeyType`, `onSubmitEditing`).

## Labels and help

- **A label above the field, always there.** A placeholder disappears when it's needed most.
- A placeholder is only an example of the shape: `ana@example.com`.
- Help goes under the label or the field **before** the mistake: "At least 12 characters".
- One column. Two only for things read as one, such as city and postal code.
- The width of a field hints at the length of the answer.

## Errors

1. **Not while they are typing it for the first time.** Check when they leave the field if you're sure it's wrong, or when they press the button.
2. After an error, check **on every key**, so it goes the moment it's right.
3. Say it **under the field**, in words: what is wrong and what to do.
4. On sending with errors: go to the first one and put the focus there. With several, also say how many at the top.
5. **Never disable the button without saying why.** Let them press it, and show what's missing.
6. Keep everything they wrote. Always.

| Wrong | Right |
| --- | --- |
| Invalid input | Write the whole address, such as ana@example.com |
| This field is required | Give the trip a name |
| Date error | The last day is before the first one |
| Incorrect username or password | That email and password don't match. Send me a link instead |

## Saving

- The button says what it does: "Save trip", "Pay $88", not "Submit".
- While it's sending: the button shows it and ignores a second press, and the fields keep their words.
- It failed: say so by the button, say what is safe ("You have not been charged"), and let them press again.
- It worked: show the result itself, not only a toast.
- Money, legal things and deletion: let people check, correct or undo before it's final (WCAG 3.3.4).
- Leaving with changes: ask, or keep a draft. A draft is kinder.
- A setting saves when it's changed. A form saves with a button. Don't mix the two on one screen.

## Long forms

- More than about 7 fields: steps, each about one thing, with a way back that loses nothing.
- Say how many steps there are, and count honestly.
- The easy questions first, the ones about money and identity last, with why you ask.
- Show everything once before the end when it costs money.

## Check your own work

- [ ] Remove one field. Can the task still be done? Then leave it out.
- [ ] Fill it in with one thumb on a small phone. The keyboard never covers the field or the button.
- [ ] Send it empty. Each error says what to do, and the focus is on the first.
- [ ] Turn the network off and send. Nothing written is lost.
- [ ] Press the button twice, fast. It is sent once.
- [ ] Autofill and paste work in every field where they can.
- [ ] With a screen reader, each field says its label, its help and its error.

## With Patine

`TextField` takes `label`, `helperText` and `error` and joins them for screen readers. The `…Field` pickers do the same. `Button status` shows pending, success and error. `InputOTP` is one field to autofill.

## Sources

[WCAG 2.2: input assistance](https://www.w3.org/TR/WCAG22/#input-assistance) · [GOV.UK: error message](https://design-system.service.gov.uk/components/error-message/) · [web.dev: Learn Forms](https://web.dev/learn/forms) · [React Native: TextInput](https://reactnative.dev/docs/textinput)
