import type { Course } from "@fahimx/shared-types";

export const courses: Course[] = [
  {
    id: "terminal-fundamentals",
    title: "Terminal Fundamentals",
    description: "Learn what a terminal is, how to navigate your file system, and run your first commands — no experience required.",
    level: "beginner",
    track: "Operating Systems & Terminals",
    estimatedMinutes: 45,
    lessons: [
      {
        id: "tf-what-is-terminal",
        title: "What Is a Terminal?",
        objectives: ["Understand what a terminal is", "Distinguish shell from terminal", "Run your first command"],
        sections: [
          {
            heading: "The terminal, decoded",
            body: "A terminal is a text-based interface to your computer. Instead of clicking icons, you type commands and the computer replies in text. The program that actually interprets your commands is called a shell — PowerShell on Windows, Bash on Linux/macOS, and others.",
          },
          {
            heading: "Your first command",
            body: "Every shell shows a prompt ending in a symbol like $ or >. Type a command and press Enter. Try printing your current location:",
            code: "pwd",
            shell: "bash",
            callout: { type: "tip", text: "On Windows PowerShell, type Get-Location instead — or just pwd, which also works." },
          },
          {
            heading: "Arguments and flags",
            body: "Commands can take arguments (what to act on) and flags (options that change behavior). For example, ls lists files; ls -la lists them with details including hidden files.",
            code: "ls -la",
            shell: "bash",
          },
        ],
        exercises: [
          {
            id: "tf-ex-1",
            kind: "sandbox",
            prompt: "In the sandbox terminal, print your current working directory.",
            labId: "filesystem-basics",
            acceptCommands: [["pwd"], ["Get-Location"]],
            hint: "The command is three letters: p-w-d.",
            explanation: "pwd (print working directory) shows where you are in the file system.",
          },
          {
            id: "tf-ex-2",
            kind: "quiz",
            prompt: "What does the shell do?",
            options: [
              "Draws the terminal window",
              "Interprets and executes the commands you type",
              "Manages your mouse and keyboard",
              "Stores your files",
            ],
            correctIndex: 1,
            explanation: "The terminal is just the display; the shell is the program that reads your commands and runs them.",
          },
        ],
        quiz: [
          { question: "Which of these is a shell?", options: ["PowerShell", "Notepad", "File Explorer", "Task Manager"], answerIndex: 0 },
          { question: "What does `ls -la` do differently from `ls`?", options: ["Nothing", "Shows hidden files and details", "Deletes files", "Lists only directories"], answerIndex: 1 },
        ],
      },
      {
        id: "tf-navigating",
        title: "Navigating Files and Folders",
        objectives: ["List directory contents", "Change directories", "Understand absolute vs relative paths"],
        sections: [
          {
            heading: "Looking around",
            body: "Use ls (Bash) or Get-ChildItem/dir (Windows) to see what's in the current folder. Use cd to move between folders. Use .. to go up one level.",
            code: "ls\ncd projects\nls",
            shell: "bash",
          },
          {
            heading: "Paths",
            body: "A path tells the computer where something is. /home/user/docs is absolute (starts from the root). docs/report.pdf is relative (from where you are). ~ means your home folder.",
            callout: { type: "warning", text: "On Windows, absolute paths look like C:\\Users\\you\\docs. PowerShell accepts both / and \\ as separators." },
          },
        ],
        exercises: [
          {
            id: "tf-ex-3",
            kind: "sandbox",
            prompt: "Navigate into the 'projects' folder, then list its contents.",
            labId: "filesystem-basics",
            targetState: {
              cwd: "/home/user/projects",
              fs: {
                type: "dir",
                children: {
                  home: { type: "dir", children: { user: { type: "dir", children: { projects: { type: "dir", children: {} } } } } },
                },
              },
            },
            acceptCommands: [["cd projects"], ["cd /home/user/projects"]],
            hint: "cd means 'change directory'.",
            explanation: "cd projects moves into the projects folder relative to your current location.",
          },
        ],
      },
      {
        id: "tf-files",
        title: "Creating, Reading, and Deleting Files",
        objectives: ["Create directories and files", "Read file contents", "Delete safely"],
        sections: [
          {
            heading: "Make and break",
            body: "mkdir creates directories. echo writes text to a file (use > to overwrite, >> to append). cat reads a file. rm deletes — be careful with it.",
            code: "mkdir notes\necho \"hello\" > notes/a.txt\ncat notes/a.txt",
            shell: "bash",
          },
          {
            heading: "Deleting safely",
            body: "rm -r deletes directories recursively and rm -rf forces it. There is no undo in a real terminal. Prefer moving files to a trash folder until you're confident.",
            callout: { type: "warning", text: "rm -rf on the wrong path can destroy data. Always double-check the path." },
          },
        ],
        exercises: [
          {
            id: "tf-ex-4",
            kind: "sandbox",
            prompt: "Create a directory called 'reports', then create a file 'reports/summary.txt' containing the text 'done'.",
            labId: "filesystem-create",
            acceptCommands: [
              ["mkdir reports", "echo done > reports/summary.txt"],
              ["mkdir reports && echo done > reports/summary.txt"],
            ],
            hint: "You can chain commands with && or run them one at a time.",
            explanation: "mkdir creates the folder; echo with > writes the file.",
          },
          {
            id: "tf-ex-5",
            kind: "command-writing",
            prompt: "Write the Bash command that lists all files in the current directory including hidden ones, in long format.",
            expectedCommand: "ls -la",
            acceptCommands: [["ls -la"], ["ls -al"], ["ls -l -a"], ["ls -a -l"]],
            hint: "Two flags: one for 'all' and one for 'long'.",
            explanation: "ls -la combines -l (long format) and -a (all files including dotfiles).",
          },
        ],
      },
    ],
  },
  {
    id: "git-essentials",
    title: "Git Essentials",
    description: "Version control from zero: init, add, commit, branch, push — the commands you'll use every day.",
    level: "beginner",
    track: "Version Control",
    estimatedMinutes: 60,
    lessons: [
      {
        id: "git-what",
        title: "What Git Does",
        objectives: ["Understand version control", "Initialize a repo", "Make your first commit"],
        sections: [
          {
            heading: "Saving snapshots",
            body: "Git records snapshots of your project so you can revisit any point, compare changes, and collaborate. Think of it as a time machine for code.",
          },
          {
            heading: "The core loop",
            body: "git init creates a repository. git status shows what changed. git add stages changes. git commit saves a snapshot. git log shows history.",
            code: "git init\ngit add .\ngit commit -m \"Initial commit\"\ngit log --oneline",
            shell: "bash",
          },
        ],
        exercises: [
          {
            id: "git-ex-1",
            kind: "command-writing",
            prompt: "Which command shows what has changed in your working directory?",
            expectedCommand: "git status",
            acceptCommands: [["git status"]],
            hint: "It's the first command everyone runs.",
            explanation: "git status shows the branch, staged changes, and unstaged changes.",
          },
          {
            id: "git-ex-2",
            kind: "quiz",
            prompt: "What does `git add .` do?",
            options: [
              "Commits all files",
              "Stages all changes for the next commit",
              "Pushes to GitHub",
              "Deletes untracked files",
            ],
            correctIndex: 1,
            explanation: "git add stages changes; git commit records them. Staging lets you choose what goes into each commit.",
          },
        ],
        quiz: [
          { question: "Which command creates a new repository?", options: ["git start", "git init", "git new", "git create"], answerIndex: 1 },
          { question: "git commit -m \"msg\" requires…", options: ["Nothing staged — it commits everything", "Changes to be staged first", "A remote repository", "Internet access"], answerIndex: 1 },
        ],
      },
      {
        id: "git-remote",
        title: "Branches, Remotes, and GitHub",
        objectives: ["Create branches", "Push and pull", "Clone repositories"],
        sections: [
          {
            heading: "Branches and remotes",
            body: "A branch is an independent line of development. origin is the default name for your remote repository (usually on GitHub). git push sends commits up; git pull brings changes down.",
            code: "git checkout -b feature-login\ngit push -u origin feature-login",
            shell: "bash",
          },
          {
            heading: "Cloning",
            body: "git clone copies a remote repository to your machine. You'll do this every time you start work on an existing project.",
            code: "git clone https://github.com/user/repo.git",
          },
        ],
        exercises: [
          {
            id: "git-ex-3",
            kind: "command-writing",
            prompt: "Write the command to clone a repository into a folder named 'my-app'.",
            expectedCommand: "git clone <url> my-app",
            acceptCommands: [["git clone https://github.com/user/repo.git my-app"]],
            hint: "git clone REPO_URL DIRECTORY",
            explanation: "The optional second argument names the target directory.",
          },
          {
            id: "git-ex-4",
            kind: "sandbox",
            prompt: "You have a virtual repo. Stage all changes and commit them with the message 'save work'.",
            labId: "git-basics",
            acceptCommands: [["git add . && git commit -m \"save work\""], ["git add .", "git commit -m \"save work\""]],
            hint: "Two commands: stage, then commit.",
            explanation: "git add . stages everything; git commit -m records the snapshot.",
          },
        ],
      },
    ],
  },
  {
    id: "powershell-basics",
    title: "PowerShell for Beginners",
    description: "Master the Windows shell: cmdlets, pipelines, aliases, and the differences from Bash.",
    level: "beginner",
    track: "Operating Systems & Terminals",
    estimatedMinutes: 50,
    lessons: [
      {
        id: "ps-intro",
        title: "PowerShell vs Bash",
        objectives: ["Understand cmdlets", "Use pipelines", "Translate common Bash commands"],
        sections: [
          {
            heading: "Cmdlets, not just commands",
            body: "PowerShell commands are called cmdlets and follow a Verb-Noun pattern: Get-ChildItem, Set-Content, Remove-Item. Many have friendly aliases — ls works, but it secretly runs Get-ChildItem.",
            code: "Get-ChildItem -Force\nGet-Content notes.txt\nGet-Process node",
            shell: "powershell",
          },
          {
            heading: "The pipeline |",
            body: "Like Bash, PowerShell pipes output between commands with |. But instead of raw text, it passes structured objects — which makes filtering powerful.",
            code: "Get-Process | Where-Object { $_.CPU -gt 100 } | Sort-Object CPU -Descending",
            shell: "powershell",
            callout: { type: "tip", text: "Where-Object filters objects; Select-Object picks properties. Aliases: ? and select." },
          },
        ],
        exercises: [
          {
            id: "ps-ex-1",
            kind: "command-writing",
            prompt: "Write the PowerShell command to list all files including hidden ones in the current directory.",
            expectedCommand: "Get-ChildItem -Force",
            acceptCommands: [["Get-ChildItem -Force"], ["gci -Force"], ["ls -Force"]],
            hint: "Verb-Noun pattern; the flag is -Force.",
            explanation: "Get-ChildItem -Force shows hidden items — the PowerShell equivalent of ls -la.",
          },
          {
            id: "ps-ex-2",
            kind: "quiz",
            prompt: "In PowerShell, what does the pipe symbol | do?",
            options: [
              "Runs commands in parallel",
              "Passes output objects from one cmdlet to the next",
              "Comments out the rest of the line",
              "Redirects output to a file",
            ],
            correctIndex: 1,
            explanation: "PowerShell pipelines pass structured .NET objects, not just text.",
          },
        ],
      },
    ],
  },
];

export function getCourse(id: string): Course | undefined {
  return courses.find((c) => c.id === id);
}

export function getLesson(courseId: string, lessonId: string) {
  return getCourse(courseId)?.lessons.find((l) => l.id === lessonId);
}
