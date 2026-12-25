---
name: not-generic-ui
description: Make an app or web screen look designed for this product instead of generated. Use before building the first screen of an app or site, when choosing a look, or when someone says a screen looks generic, bland, templated, "like AI made it", or asks to make it nicer, more premium or more distinctive. Gives decisions to make before code, the marks of a generated screen, and what to do in place of each.
license: MIT
metadata:
  homepage: https://patine.dev
---

# A screen that belongs to its product

A generated screen is rarely wrong. It is the average of every screen: nothing on it could only be here. Fix that with decisions, not decoration.

## Decide first, in five lines

Write these down before any code, and show them to the person if you can:

1. **Who opens this, where, for what?** "A nurse, standing, with one hand, to see who is next." Not "users, to manage tasks".
2. **The one thing** they must see first. One, not three.
3. **A look in one concrete reference** from outside software: a train timetable, a seed packet, a field notebook. "Clean and modern" decides nothing.
4. **The one bold move**: a typeface, a huge number, a full-width picture, an odd color, a gesture. Everything else stays quiet so it can be heard.
5. **What this app would never do.** A bank never bounces. A children's game is never gray.

If the person gave a brand (a logo, a color, a site), it wins over all of this. Ask for it when there's none in the project.

## The marks of a generated screen

Each one is fine by itself, once, for a reason. Three together and the screen is nobody's.

| Mark | Why it says nothing | Instead |
| --- | --- | --- |
| A big icon in a pale circle over a centered title | It illustrates the word next to it | The thing itself: a real row, a figure, a photo. Or just the words |
| Everything centered | Nothing leads the eye | Align to the leading edge. Center only a screen with one short thought |
| Violet to blue gradients, glows, frosted cards | It's the default of the tools | One flat brand color, used once a screen |
| Three equal cards: icon, title, two lines | Says all three matter the same, so none does | One large, two small; or a plain list |
| A card in a card in a card | Borders do the work that space should | Group with space, then a hairline, then a card, in that order |
| Every corner the same large radius | No part is different from another | Inner radius = outer radius minus the padding between them |
| Emoji or sparkles as icons | They change with the system and with fashion | One icon set, one stroke weight |
| "Welcome back, John!", "Unlock your potential" | Fits every app there is | A fact only this app knows: "2 invoices are due Friday" |
| Round sample data: 100, 50%, John Doe, Lorem | Nobody designed for the real thing | Real lengths, a long title, a zero, `$1,284.50` |
| Badges such as "New" and "Best value" on several things | Shouting twice is noise | One badge a screen, or none |
| Everything fades up on load | Motion that means nothing | Move what changed, when it changed |

## Hierarchy with few means

- Give a screen **three levels of text**: one large, one normal, one quiet. A fourth has to earn it.
- Make the largest at least **1.6 times** the body. 18 beside 16 looks like a mistake.
- Set quiet text apart by color **or** size, and never under a contrast of 4.5:1.
- **One filled button a screen.** The second is outlined or plain text. If two seem equal, you haven't decided what the screen is for.
- Space is what groups: put **twice as much between groups as inside them**.

## The squint test

Shrink the screen or blur it. You should still see one starting point and the groups. If it's an even gray, make the main thing bigger, and take away until it leads.

## Wrong and right

A meditation app's first page.

```tsx
// Wrong: could be a bank, a gym or a to-do app
<View style={styles.center}>
  <View style={styles.circle}><Icon name="moon" size={40} /></View>
  <Text style={styles.title}>Sleep deeper</Text>
  <Text style={styles.quiet}>Fall asleep faster with guided sessions.</Text>
</View>

// Right: a question whose answer changes the app, large, from the leading edge
<View style={styles.page}>
  <Text style={styles.huge}>When do you want a quiet moment?</Text>
  <Text style={styles.quiet}>We remind you once a day, then.</Text>
  <Choices options={['Before the day starts', 'In the middle of it', 'When it is over']} />
</View>
```

## Check your own work

- [ ] Cover the logo. Could this screen belong to another product? Name the one thing that says it couldn't.
- [ ] Count the marks in the table above. More than two: change them.
- [ ] One filled button. One starting point. Three levels of text.
- [ ] The sample data has a long name, a zero and an awkward number, and the layout holds.
- [ ] Take one element away. If nothing is lost, leave it out, and try another.
- [ ] No claim, number, quote or face that isn't real.

## With Patine

`make_theme` turns the brand color and a mood into a theme for light and dark; a typeface in `typography.fonts` gives it character. Style the theme, not single components. `npx -y @patine-ui/mcp check` reports the icon in a circle and controls that do nothing.
