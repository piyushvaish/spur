# Spur onboarding demo

Two small UX improvements to Spur, built as a static replica: plain HTML, CSS and JS, with no build step.

**Design overview:** https://piyushvaish.github.io/spur/design.html

**Live demos**
- [AI animation](https://piyushvaish.github.io/spur/ai-animation.html): the sparkle icon introduces Spur AI on a user's first visit.
- [No-website flow](https://piyushvaish.github.io/spur/no-website-flow.html): "I don't have a website" now offers a sample store, so a new brand can keep setting up.

## 1. First-visit AI intro

The AI sparkle next to the account name was easy to miss. On the first visit to Home it now glows, sends out two soft rings and shows a short "Meet Spur AI" tooltip. After that it never animates again; a flag is saved in `localStorage`.

- Clicking the icon, **Got it**, **Ask AI** or pressing Esc dismisses it. It also fades after 9 seconds.
- With "Reduce motion" on, nothing moves: the icon just glows gently.
- The demo page replays the intro on every open and has a **Replay AI intro** button.

![AI intro](screenshots/ai-intro.png)

## 2. "No website yet?" → Use a sample store

Before, a brand without a website could only take a tour or book a sales call; neither lets them set up their own account. A new first option, **Use a sample store**, now:

1. fills the Website field with `sample-store.example`, visibly;
2. explains what happened in a notice under the field, with a **Sample** tag and a **Use my own website** link;
3. continues to the channel step, which reminds the user they're on the sample store;
4. shows a "You're on sample data" bar on Home until a real website is added.

The 14-day trial still starts only when a real channel is connected.

![No-website modal](screenshots/no-website-modal.png)
![Sample store filled in](screenshots/sample-store.png)

## Files

| File | What it is |
| --- | --- |
| `ai-animation.html` | Standalone demo of the AI intro (everything inlined) |
| `no-website-flow.html` | Standalone demo of the no-website flow (everything inlined) |
| `index.html` | Full replica: Home (`#/`), website step (`#/website`), channel step (`#/channel`) |
| `ai-spark.js` | AI intro logic: first visit only, dismissal, reduced motion |
| `onboarding.js` | Onboarding steps and sample-store mode |
| `styles.css` | All styles; the animation is in the "AI SPARKLE" block |

To run it locally, open any `.html` file in a browser.
