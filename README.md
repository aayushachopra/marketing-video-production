# Marketing Video Production

A Claude plugin that makes animated marketing videos. Give Claude a business name, a link or a short brief, and it writes the story, draws the film, adds music, captions and a voiceover, and hands you a finished MP4.

![The same scene in different styles](docs/styles.webp)

## What it makes

Product demos, explainers, launch teasers, social ads, offers, event promos, app walkthroughs and brand films, from 6 to 90 seconds, in widescreen, square or vertical.

There are eleven styles: flat, paper cutout, comic ink, whiteboard sketch, blueprint, neon, 3D toy, clay, toon, low poly and night. It can also make films that are only moving words. You can add your own logo, screenshots, colors and fonts.

## Install

**In the Claude app:** go to Customize, then Plugins, add a marketplace, and enter `aayushachopra/marketing-video-production`. Then install Marketing Video Production.

**In Claude Code:**

```
claude plugin marketplace add aayushachopra/marketing-video-production
claude plugin install marketing-video-production@aayushachopra
```

## Try it

Ask in plain words. For example:

1. "Make a 20 second vertical ad for my dog grooming van. Bookings are at example.com. Paper cutout style, friendly."
2. "Make a 45 second product demo from this link, using the screenshots I attached and our logo."
3. "Make a 10 second launch teaser with only moving words, no voice. Black and orange."

Then keep talking: "make it faster", "try it in clay", "give me a square version for LinkedIn".

## How it works

1. Claude reads your brief or website and picks a goal, a story and a style.
2. It writes the script and records the voices, if the film has any.
3. It draws every shot in code, checks the frames, and mixes music and sound effects that are also made in code.
4. It joins everything into an MP4 and checks the file.

A short 2D film usually takes 15 to 30 minutes. A minute or more in 3D can take 40 to 60. The first run is slower because of the downloads below.

## What it downloads and runs

Everything runs where Claude is running: Claude's own workspace, or your computer if you use Claude Code. The plugin has no server, no account and no tracking, and it doesn't send your files anywhere.

The first time, its setup step installs:

- From npm: Three.js, esbuild and the fonts your film uses (Fontsource).
- From PyPI: Qwen-TTS, faster-whisper, SciPy, librosa, SoundFile, OpenCV and Playwright.
- The Chromium browser that Playwright uses to draw frames, if there isn't one already.
- From Hugging Face: the voice model (about 5 GB, or 9 GB if you invent a new voice) and a small speech recognition model used for timing captions.

You need Node.js, Python 3 and FFmpeg. On your own computer, run it inside a Python virtual environment, because setup uses pip.

## If something goes wrong

- **The voices won't download:** allow `huggingface.co` in Claude's network settings, or ask for a film with captions and music only.
- **It is slow:** ask for a 2D style. They render about ten times faster than 3D.
- **A voice sounds off:** ask for another take or another voice. Claude can't hear, so listen before you publish.
- **Anything else:** open an issue at <https://github.com/aayushachopra/marketing-video-production/issues>.

## Please use it honestly

Use numbers, logos and pictures you have the right to use. Only copy a real person's voice with their clear permission. Tell people when a voice is made by AI where the law or the platform asks for it.

## License

MIT. See [LICENSE](LICENSE). The tools it downloads have their own licenses.
