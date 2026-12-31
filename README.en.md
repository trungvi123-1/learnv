<div align="center">

<img src="logo/learnv-icon.svg" width="88" alt="">

# LearnV

**Your whole study desk in a single file.**<br>
Flashcards, tests, a schedule, grades and an AI tutor that knows your weak spots.

[![Windows installer](https://github.com/trungvi123-1/learnv/actions/workflows/windows.yml/badge.svg?branch=main)](https://github.com/trungvi123-1/learnv/actions/workflows/windows.yml)
![Version 9](https://img.shields.io/badge/version-9-4b259f)
![Works offline](https://img.shields.io/badge/works-offline-4b259f)
![Five languages](https://img.shields.io/badge/languages-en_%C2%B7_vi_%C2%B7_zh_%C2%B7_ja_%C2%B7_ko-4b259f)

[Features](#features) · [Install](#install) · [Quick start](#quick-start) · [AI tutor](#ai-tutor) · [Your data](#your-data) · [Development](#development) · [Full guide](docs/guide.md) · [Tiếng Việt](README.md)

</div>

![The Today page: tasks for the day, a countdown to the next exam and focus time](docs/en/today.png)

LearnV is one place to study, prepare for exams and keep track of grades. The whole app is one HTML file: open it in Chrome or Edge and it runs, without an account and without the internet. The AI tutor is optional and uses your own API key.

## Features

| Part | What you can do |
| --- | --- |
| **Flashcards** | Six ways to study: Flip cards, Learn, Test, Match, Ink Blast and Spaced review. Diagram cards put names on a picture |
| **Tests** | Choose the number of questions, the time and the types. A test hands itself in when time is up, and a chart shows your progress |
| **Folders and labels** | Nested folders with drag and drop, and a colored label for every subject |
| **AI tutor** | Explains, sets homework for your weak spots, grades it, turns pictures and PDFs into cards, and plans your week |
| **Everything around it** | Schedule, to-do list, focus timer, notes, a log of mistakes, grades and statistics |
| **Formulas** | Maths with `$\frac{1}{2}$` and chemistry with `$\ce{H2O}$` |
| **Private** | Your data stays on your computer. The app only goes online when you use the AI |

<table>
<tr>
<td width="50%"><img src="docs/en/flashcards.png" alt="Decks with folders and subject labels"></td>
<td width="50%"><img src="docs/en/create-a-test.png" alt="The window for creating a test"></td>
</tr>
<tr>
<td align="center">Flashcards</td>
<td align="center">Create a test</td>
</tr>
</table>

The app speaks English, Vietnamese, Chinese, Japanese and Korean. Pick your language at the top of the first screen.

## Install

### In the browser (recommended)

1. Open [`learnv.html`](learnv.html) and press **Download raw file**.
2. Keep it in a folder where it can stay, such as `Documents`.
3. Open it in **Chrome** or **Edge**.

### As a Windows app

For the 64-bit versions of Windows 10 and 11. The first step needs a GitHub account.

1. Go to [Actions › Bộ cài Windows](https://github.com/trungvi123-1/learnv/actions/workflows/windows.yml) and open the latest run with a green tick.
2. Scroll down to **Artifacts**, download **LearnV-Setup** and unpack it.
3. Run `LearnV-Setup-9.exe`. It does not need administrator rights.

> [!NOTE]
> The installer is not signed yet, so Windows may warn about an unknown publisher. Only run a file that you downloaded from this repository yourself.

## Quick start

1. On the first screen, fill in your name, class and goal, choose your subjects and press **Open the notebook**. To look around first, press **Try it with sample data**.
2. Go to **Flashcards › Create deck**, name the deck and type the first few cards.
3. Press **Done, back to the deck**, then choose **Learn**.

The [full guide](docs/guide.md) covers every way to make cards, the study modes, shortcuts and common questions.

## AI tutor

LearnV neither sells nor includes an AI. You use your own key and pay the provider directly for what you use. Everything else works without a key.

1. Go to **Settings › AI connection** and choose a provider.
2. Press **Get an API key** to open the page where you create one, then copy it.
3. Paste the key and press **Save and test**.

| Provider | Reads pictures | Reads PDFs |
| --- | :---: | :---: |
| Claude (Anthropic) | yes | yes |
| Gemini (Google) | yes | yes |
| ChatGPT (OpenAI) | yes | no |
| Others: OpenRouter, Groq, DeepSeek, Ollama… | depends on the model | no |

The page **About me** shows word for word what is sent about you, and lets you change or delete every line of it. An AI can be wrong, so check the answers that matter.

> [!IMPORTANT]
> Never give your key to anyone, do not paste it on a shared computer, and set a spending limit in your API account.

## Your data

- Your data stays on your computer and is **not synced** between computers, browsers, or the browser and the Windows app.
- Clearing your browsing data deletes what the browser version has saved. Do not use a private window.
- **Settings › Download backup** saves everything to one file. Once a week is a good habit. The file does not contain your API key.
- On another computer, open the backup under **Settings › Restore from file**.

## Development

You need Node.js 22. Packing the Windows app also needs [NSIS](https://nsis.sourceforge.io).

```sh
npm ci
npm run build                     # joins src/ into learnv.html
npx playwright install chromium   # the browser for the tests, needed once
npm test                          # runs all tests
npm run desktop                   # makes the Windows installer in dist/
```

| Where | What is in it |
| --- | --- |
| [`src`](src) | The app, numbered in the order in which it is joined |
| [`src/lang`](src/lang) | Translations into English, Chinese, Japanese and Korean |
| [`desktop`](desktop) | The Windows app (Electron) and the script of the installer |
| [`tests`](tests) | Automatic tests |
| [`build.mjs`](build.mjs), [`i18n.mjs`](i18n.mjs) | Join everything into one file, and separate the texts from the code |

**To change a text,** write it in Vietnamese right in the code, then add its translations to the four files in `src/lang`. If one is missing, the build stops and tells you which.

**Automation:** on every push to `main`, GitHub packs the installer on Windows, installs it and checks that the app opens.

## License

All rights reserved. Please ask the owner of this repository before you copy or republish it.

LearnV uses [KaTeX](https://katex.org), [marked](https://marked.js.org), [DOMPurify](https://github.com/cure53/DOMPurify), [Lucide](https://lucide.dev), [Electron](https://www.electronjs.org) and the fonts Be Vietnam Pro and Patrick Hand. Each keeps its own license, see [`licenses`](licenses).
