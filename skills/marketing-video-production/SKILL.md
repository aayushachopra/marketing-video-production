---
name: marketing-video-production
description: Make any kind of animated marketing video from scratch and deliver a finished MP4. Product demos, explainers, brand films, launch teasers, social ads, offers, event promos, how-to videos, app walkthroughs, pitch and sales videos. Eleven visual styles (flat, paper cutout, comic ink, whiteboard sketch, blueprint, neon, 3D toy, clay, toon, low poly, night) plus moving words, with natural voices or none, music, captions, real logos and screenshots, widescreen, square or vertical. Use whenever someone wants a video, ad, reel, promo or animation for a business, product, idea or event, even if they only give a name or a link, and to change the script, style, voice, shape or length of a film made with it. Not for editing footage they already have.
---

# Marketing video production

Turns a request, a name or a link into one finished film. Everything is drawn in code by the engine in `studio/`: no stock footage, AI video credits or licences.

The engine is general. The style, the story and the format are choices to make fresh for each job. Don't default to the last film's look or story.

## 1. Decide five things
Work these out from the request, the company's site and past chats. Ask only if a wrong guess would waste the whole render, in one message, at the start.

| Decision | How |
|---|---|
| **Goal** | What should the viewer do or feel next? One thing only. |
| **Place** | Website, LinkedIn, email: 1920x1080. Reels, Shorts, TikTok, Stories: 1080x1920. Feed posts: 1080x1350 or 1080x1080. |
| **Length** | Ad 6 to 15 s, social 15 to 35 s, demo or explainer 30 to 75 s, brand film 60 to 90 s. |
| **Story** | Pick a format in `references/storytelling.md`: twelve of them, matched to goals. |
| **Style** | Pick from the table below. When unsure, draw the same frame in two or three styles with `variant` and compare them yourself. |

| Style | Suits | |
|---|---|---|
| `flat` | software, finance, health, anything that must look clean | 2D |
| `paper` | warm stories, food, education, charities, small brands | 2D |
| `ink` | jokes, bold offers, youth brands | 2D |
| `sketch` | explaining an idea; things draw themselves as the voice speaks | 2D |
| `blueprint` | engineering, building, "how it works inside" | 2D |
| `neon` | launches, games, music, events | 2D |
| `toy` | friendly business stories with characters | 3D |
| `clay` | charming, premium, handmade | 3D |
| `toon` | comic energy with depth | 3D |
| `lowpoly` | games, logistics, big worlds | 3D |
| `night` | dramatic reveals | 3D |
| words only | loud ads, quotes, announcements, no voice needed | any |

2D renders in about the time it takes to watch. 3D takes about ten times longer, so choose it for a reason.

## 2. Learn the subject
Read the site: home, product, pricing, about. Look at the home page in a browser for colours, fonts and tone. Write down who buys, their pain in their own words, what the product does about it, the proof, and every number with its conditions. Ask for a logo file and screenshots if the film shows a product; build without them if they don't arrive.

## 3. Make it
```
cp -r <this skill>/studio ./film-studio && cd film-studio   # any folder you can write to
python3 studio.py new acme --from demo --style paper --size 1080x1920
# edit projects/acme/project.json: title, fonts, palette, voices, lines
python3 studio.py setup                   # once, and again if the fonts change
python3 studio.py draft acme              # estimated timing, so you can draw before any voice exists
python3 studio.py voices acme --takes 2   # in the background, while you build the shots
```
Starters for `--from`. Take the nearest one and replace its story:
- `demo`: hook, problem with a character, product on screen, result, ask. 2D, works in all six 2D styles.
- `characters`: two people, a collapse, a fix. 3D, works in all five 3D styles.
- `words`: fast words, no voice. Vertical.
- `styles`: one scene in all eleven styles. Read it for how styles are mixed in one film, or render it to let someone choose.

Then write `film.js` and `score.py` with `references/engine.md` open.
```
python3 studio.py timeline acme           # real timing from the voices; every line should match 100%
python3 studio.py score acme              # music, effects, mix; no line may be marked TOO LOW
python3 studio.py stills acme 0.5 7.2 19  # any moments, any time
python3 studio.py grid acme 1             # a frame a second; look at every sheet before rendering
python3 studio.py render acme             # background for 3D
python3 studio.py finish acme             # joins, checks, prints the file's path
```
One shot to fix afterwards: `render acme --from 12 --to 15`, then `finish`. Another shape for another place: `variant acme acme_wide 1920x1080`, then check the framing. Cover image: `poster acme 3.2`.

## project.json
- `lines`, in order. Spoken: `{"id","who","say","gap"}`, where `gap` is the seconds of room before it. Silent: `{"id","show","secs"}`; its words are spread over the time, so moving words and `wt()` still work. A film can be all spoken, all silent, or both.
- `voices.<who>`: `{"house":"narrator"}`, `"older_man"` (gravelly, sceptical) or `"bright_woman"` (warm, upbeat). For any other voice give `design` (who they are) and `sample` (two sentences), run `studio.py design acme who`, then set `ref` and `ref_text`. Match the voice to the audience instead of always using the narrator.
- `palette`: `dark`, `brand` and `accent` are enough; the rest is worked out. `fonts`: any Google font on Fontsource, with the weights used.
- `style`, `size`, `tail` (seconds held at the end), `language` (English, Spanish, French, German, Italian, Portuguese, Russian).
- `assets/`: put `logo.png`, screenshots or product photos here and use `logo('logo',...)` or `picture('screen1',...)`. Use the person's own files or ones they have the right to use.

## Voices
Robotic voices are the most common complaint, so take more care here than anywhere else.
- The local voices are free and cleared for commercial use (Qwen3-TTS, Apache 2.0). They take about 7 to 10 seconds of work per second of speech per take on 2 cores.
- Write for the ear: short sentences, numbers as words, commas where breaths belong.
- For ElevenLabs, first compare the balance with the script's character count. If its audio can't be downloaded here, ask the person to attach it, then `split acme nar file.mp3` cuts it into lines. The same command takes the person's own recording. Copy a real person's voice only with their clear yes.
- Claude can't hear. `finish` proves the words are understandable, not that they sound good. Say so and ask for one listen.
- A name you can't be sure how to pronounce goes on screen, not in the narration.
- No voice at all? Leave `voices` and `timeline` out: `draft` then `score` makes the same film with captions and music.

## What makes it good
- Frame one is already the most interesting thing. No logo or greeting first.
- One idea per shot, and a visible change every 2 to 3 seconds.
- It works with the sound off. Titles say what the voice doesn't; hide captions where a big title repeats them.
- Give colour a job: `accent` for the one thing to look at.
- Sound sits on the same expression as its picture. `mood()` offers playful, confident, calm, tense, hype, laidback and epic; add layers as the film builds.
- End on one ask, with the name readable for at least 1.5 seconds.
- No em dashes in titles, captions or notes.

## Honesty
- Numbers come from the company or the person, with their conditions on screen. Mark invented data in a demo as an example. No invented customers, quotes, reviews or results.
- Never redraw someone's logo or a known character. Use the file, or set the name in type. No likeness of a real person.
- Leave out anything private, unannounced or only said in a call.
- A film about someone else's company is delivered privately, with a note that it needs their yes before posting.

## Delivery
Send the person one finished film file, not scripts or test frames. Say early how long it will take: about 15 to 30 minutes for a short 2D film, 40 to 60 for a minute or more in 3D. Send a short note when the render starts. Then say what the film does in two or three lines and what they need to check.

## When something is wrong
| Sign | Fix |
|---|---|
| Looks generic | go back to the one picture in storytelling.md; the image is weak, not the drawing |
| 3D whites blown out or no shadows | change `sun`, `hemi`, `env` in `stage({...})` |
| 3D character keeps a pose from another shot | call `p.stand()` first in every shot; it also resets height, so set `g.position.y` after it |
| Raised arms look like panic | hands beside the head read as fear; for joy put them wide and high with a closed smile |
| Title collides with the scene | move the camera target, not the title |
| Vertical crops people | bring them closer together and stack things; `H>W` tells you the shape |
| Voice model fails to load | `huggingface.co` must be on the allowed domains; the first download is about 5 GB, 9 GB with voice design. If it stays blocked, offer a film with no voice or ask for a recording and use `split`; don't stall |
| `no word starting ...` | the script changed; update the `wt()` calls it names |
| A render part fails | render those seconds again with `--from` and `--to` |
