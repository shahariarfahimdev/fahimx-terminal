# FahimX Terminal user guide

**Learn. Command. Build. Automate.**

FahimX Terminal is a place to learn command-line skills and try them in a browser. This guide covers the public web app and the experimental desktop build by Shahariar Fahim.

[Open FahimX Terminal](https://fahimx-terminal.vercel.app/) · [Printable quick start](FahimX-Terminal-Quick-Start.pdf)

## Run your first commands

Open the live app and finish the first-run setup. Choose **Terminal** in the navigation. **Sandbox Mode** interprets a set of commands against a virtual filesystem. You can create practice files without changing files on your computer. Git commands in the sandbox also use simulated data.

Enter these commands one line at a time. Press **Enter** after each one.

```sh
pwd
mkdir practice
cd practice
echo "hello from FahimX" > notes.txt
ls
cat notes.txt
```

The first command shows your starting directory. The next two create and enter a folder. The **>** symbol writes the message into **notes.txt**, replacing the file if it exists. **ls** lists that file, and **cat** prints **hello from FahimX**. Use `help` to see what the browser can run.

![FahimX Terminal in Sandbox Mode after creating and reading a practice file](images/terminal-sandbox.png)

## Choose what to practice next

| Open | Use it to |
| --- | --- |
| **Academy** | Follow lessons and exercises in Terminal Fundamentals, Git Essentials, or PowerShell for Beginners. |
| **Labs** | Solve a practical task and check whether the sandbox reached the expected state. |
| **Atlas** | Search for a command and review its examples, platform, and risk notes. |
| **Knowledge** | Browse the A–Z command index and open a guided explanation. |
| **Translator** | Find comparable commands for PowerShell, Command Prompt, and Bash. Check each example's behavior before copying it into a real shell. |
| **Cloud** | Read CLI reference cards. For live tool detection, open **System** from the desktop development build. |

**Ctrl+Shift+P** opens command search on Windows and Linux. Use **Command+Shift+P** on macOS or the search control in the app. **Esc** closes the search. Learning progress, favorites, and preferences are stored in the current browser profile. Clearing site data removes them from that browser.

## Use the command assistant

On the Terminal page, ask the **AI Command Assistant** a focused question such as **“How do I list files?”**. The offline assistant matches your request to common tasks and reference entries. It shows a command and an explanation without requiring an account or API key. Review the command, the selected shell, and the example path before running it.

The repository also contains an optional Vercel endpoint at `POST /api/ai`. Its Gemini key belongs in the deployment's server-side `GEMINI_API_KEY` environment variable. The current Terminal page uses the offline assistant even if a Gemini preference is selected. Live Gemini calls are awaiting verification. [Security documentation](../SECURITY.md)

## Run the project locally

The repository requires Node.js 20 or newer and npm. Run these commands from the repository root.

```sh
npm install
npm run dev:web
```

Open [http://localhost:5173](http://localhost:5173). To make a production web build, run `npm run build:web`. The build is written to `apps/web/dist`. Run `npm run verify` to check types, lint, unit tests, the web build, and command and course content.

### Try the desktop development build

Keep the web dev server running. Open a second terminal in the repository root and start Electron.

```sh
npm run dev:desktop
```

In the Electron window, open **Terminal** and select **Native shell** when the tab is available. The native shell works with your operating system, current directory, and real files. Typed commands execute directly. Use the browser sandbox for exercises you want to try in isolation.

The Windows development launcher and basic shell integration have been exercised. Packaged Windows, macOS, and Linux releases are unverified, and GitHub currently has no published installer. The web app is the easiest starting point. [Platform and packaging limitations](../KNOWN_LIMITATIONS.md)

## Troubleshooting

| If you see | Try this |
| --- | --- |
| **Command not found** in the browser | Run `help` and look up the command in **Atlas**. The browser supports a limited practice set. |
| **Native shell** is missing | Check that you opened the Electron window and that the web dev server is running. A normal browser shows **Sandbox Mode**. |
| The assistant gives an irrelevant suggestion | Name the task and shell, or search **Atlas** for the command directly. |
| Your learning progress is missing | Reopen the site in the browser profile where you practiced. Progress is saved locally. |

For project status and upcoming features, see the [roadmap](../ROADMAP.md). To report a reproducible issue, use [GitHub Issues](https://github.com/shahariarfahimdev/fahimx-terminal/issues).
