# lomdim · לומדים

חוויות למידה אינטראקטיביות לילדים, בעברית. חינמי, בלי הרשמה ובלי פרסומות.

Free interactive learning experiences for kids, in Hebrew.

**Site:** https://tulmando.github.io/lomdim/

## Experiences

| | Ages | Play | For parents |
|---|---|---|---|
| למה דבורים בונות משושים? (Why do bees build hexagons?) | 6–9 | [marble/bees](marble/bees/) | |
| איך ג׳מיני וצ׳אט GPT יודעים מה לענות? (How do digital assistants answer?) | 7–9 | [marble/digital-assistants](marble/digital-assistants/) | [parents.html](marble/digital-assistants/parents.html) |
| למה אפשר לראות את הירח ביום? (Why can we see the Moon in daytime?) | 7–9 | [marble/moon-visit](marble/moon-visit/) | |
| למה משפיענים מראים לנו צעצועים חדשים? (Why do influencers show us new toys?) | 7–10 | [marble/influencer](marble/influencer/) | [parents.html](marble/influencer/parents.html) |
| כמה יבשות יש על כדור הארץ? (How many continents are there on Earth?) | 7–8 | [marble/continents](marble/continents/) | [parents.html](marble/continents/parents.html) |
| למה יש כל כך הרבה סוגים של מפות? (Why are there so many kinds of maps?) | 11–12 | [marble/maps](marble/maps/) | [parents.html](marble/maps/parents.html) |
| למה סביבון לא נופל כשהוא מסתובב? (Why doesn't a spinning dreidel fall?) | 7–10 | [marble/sevivon](marble/sevivon/) | [parents.html](marble/sevivon/parents.html) |
| מה היה המסלול של המכבים מהרי מודיעין ועד ירושלים? (What was the Maccabees' route from Modiin to Jerusalem?) | 7–11 | [marble/maccabees](marble/maccabees/) | [parents.html](marble/maccabees/parents.html) |
| איך העבירו הודעות סודיות ופקודות קרב לפני שהיו טלפונים? (How were secret messages and battle orders sent before phones?) | 7–10 | [marble/secret-messages](marble/secret-messages/) | [parents.html](marble/secret-messages/parents.html) |
| איך בינה מלאכותית הופכת סיפור לתמונה, לסרטון או למשחק? (How does AI turn a story into a picture, a video or a game?) | 7–9 | [marble/ai-builder](marble/ai-builder/) | [parents.html](marble/ai-builder/parents.html) |
| מה רואים מהטיילת על החומות? (What do you see from the Ramparts Walk?) | 7–9 | [marble/walls-promenade](marble/walls-promenade/) | [parents.html](marble/walls-promenade/parents.html) |

`marble/moon-visit` is Marble's [Moon visit](https://withmarble.com/marble-builder/examples/moon-visit/) example, converted from English to Hebrew with the [`marble-translate`](skills/marble-translate/) skill.

Each experience is a single self-contained HTML file. It works offline, needs
no account and does not collect or send any data.

## Structure

```
index.html            Hebrew home page (GitHub Pages)
assets/fonts/         Baloo 2 and Fredoka fonts with their OFL licenses
skills/               Agent skills used to make the experiences
  marble-translate/   Translate a Marble experience between languages (with evals)
  create/             End-to-end: build a Hebrew experience, QA it, tag it and open a PR
marble/               Experiences built with the Marble Builder skill
  CREDITS.md          Attribution for Marble material
  <experience>/index.html     the game
  <experience>/parents.html   short guide for parents (where available)
```

## Credits

The experiences in `marble/` were built with the
[Marble Builder](https://withmarble.com/marble-builder/) skill by
[Marble](https://withmarble.com)
([skill source](https://github.com/withmarbleapp/os-taxonomy/tree/main/.agents/skills/marble-builder)).
See [marble/CREDITS.md](marble/CREDITS.md) for full attribution.

## License

Content in this repository is licensed under
[CC BY-SA 4.0](LICENSE). The experiences in `marble/` adapt Marble material;
see [marble/CREDITS.md](marble/CREDITS.md). The Baloo 2 and Fredoka fonts are under the
[SIL Open Font License](assets/fonts/).
