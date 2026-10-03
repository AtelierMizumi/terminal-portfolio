import type { Terminal } from "@xterm/xterm";
import { runMatrixEffect } from "./terminal";

// Track active effects for cleanup
let activeMatrixEffect: (() => void) | null = null;

import { PORTFOLIO } from "@/config/portfolio.config";

// Function to get system information
const getSystemInfo = () => {
  return PORTFOLIO.system;
};

// Define commands interface with xterm Terminal type
interface Commands {
  [key: string]: (terminal: Terminal, args?: string[]) => Promise<void>;
}

export const commands: Commands = {
  help: async (terminal: Terminal) => {
    terminal.writeln(
      "\x1b[1;36m╔════════════════════════════════════════════╗\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m   \x1b[1;37mAvailable Commands\x1b[0m                       \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m╠════════════════════════════════════════════╣\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mhelp\x1b[0m       Show this help message          \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mclear\x1b[0m      Clear the terminal               \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mecho\x1b[0m       Print text to the terminal       \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mls\x1b[0m         List files and directories       \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mcat\x1b[0m        Show content of a file           \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mabout\x1b[0m      About me                        \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mprojects\x1b[0m   List my projects                \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mskills\x1b[0m     List my skills                  \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mcontact\x1b[0m    Show my contact information     \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mcmatrix\x1b[0m    Run matrix effect               \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mfastfetch\x1b[0m  Display system information      \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mneofetch\x1b[0m   Alias for fastfetch             \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mopen\x1b[0m       Open app (music, games, files)  \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mgames\x1b[0m      Open Games Arcade               \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mtetris\x1b[0m     Play Tetris                     \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33msnake\x1b[0m      Play Snake                      \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mflappy\x1b[0m     Play Flappy Bird                \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33m2048\x1b[0m       Play 2048 puzzle                \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mdate\x1b[0m       Show current date and time      \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mwhoami\x1b[0m     Show current user               \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33muname\x1b[0m      System information              \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m                                             \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;35mEaster Eggs\x1b[0m                                \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mcoffee\x1b[0m     Spawn a cup of coffee           \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mrain\x1b[0m       Toggle rain effect              \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m║\x1b[0m  \x1b[1;33mchill\x1b[0m      Set the lofi mood               \x1b[1;36m║\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;36m╚════════════════════════════════════════════╝\x1b[0m",
    );
  },

  clear: async (terminal: Terminal) => {
    terminal.clear();
  },

  echo: async (terminal: Terminal, args: string[] = []) => {
    terminal.writeln(args.join(" "));
  },

  ls: async (terminal: Terminal) => {
    terminal.writeln(
      "\x1b[1;34mprojects\x1b[0m  \x1b[1;34mdocs\x1b[0m  \x1b[1;34mskills\x1b[0m  \x1b[1;34m.config\x1b[0m",
    );
    terminal.writeln(
      "\x1b[1;32mabout.txt\x1b[0m  \x1b[1;32mcontact.txt\x1b[0m  \x1b[1;32mresume.pdf\x1b[0m  \x1b[1;32mREADME.md\x1b[0m",
    );
  },

  cat: async (terminal: Terminal, args: string[] = []) => {
    if (args.length === 0) {
      terminal.writeln("Usage: cat <filename>");
      return;
    }

    const filename = args[0].toLowerCase();
    switch (filename) {
      case "about.txt": {
        terminal.writeln("");
        terminal.writeln(
          "\x1b[1;36m  ┌──────────────────────────────────────┐\x1b[0m",
        );
        terminal.writeln(
          `\x1b[1;36m  │\x1b[0m  \x1b[1;37mHi! I'm ${PORTFOLIO.identity.username} (${PORTFOLIO.identity.displayName})\x1b[0m \x1b[1;36m│\x1b[0m`,
        );
        terminal.writeln(
          "\x1b[1;36m  └──────────────────────────────────────┘\x1b[0m",
        );
        terminal.writeln("");

        const bioLines = PORTFOLIO.identity.bio.match(/.{1,50}(\s|$)/g) || [];
        for (const line of bioLines) {
          terminal.writeln(`  ${line.trim()}`);
        }

        terminal.writeln("");
        for (const interest of PORTFOLIO.interests) {
          terminal.writeln(
            `  \x1b[1;33m${interest.emoji}\x1b[0m  ${interest.label}`,
          );
        }
        terminal.writeln("");
        break;
      }
      case "contact.txt":
        terminal.writeln("");
        terminal.writeln("  \x1b[1;36mContact Information:\x1b[0m");
        terminal.writeln("  ─────────────────────────────");
        terminal.writeln(
          `  \x1b[1;33mEmail:\x1b[0m    ${PORTFOLIO.contact.email}`,
        );
        terminal.writeln(
          `  \x1b[1;33mGitHub:\x1b[0m   ${PORTFOLIO.contact.githubUrl.replace("https://", "")}`,
        );
        terminal.writeln(
          `  \x1b[1;33mBlog:\x1b[0m     ${PORTFOLIO.contact.blogUrl.replace("https://", "")}`,
        );
        terminal.writeln("");
        break;
      case "readme.md":
        terminal.writeln("");
        terminal.writeln("  \x1b[1;37m# Terminal Portfolio\x1b[0m");
        terminal.writeln(
          "  A virtual desktop portfolio inspired by Linux ricing & MiSide.",
        );
        terminal.writeln(
          "  Built with Next.js, TypeScript, TailwindCSS, and xterm.js.",
        );
        terminal.writeln("");
        terminal.writeln("  Type `help` to see all available commands.");
        terminal.writeln("");
        break;
      default:
        terminal.writeln(`File not found: ${args[0]}`);
        terminal.writeln("Available files: about.txt, contact.txt, readme.md");
    }
  },

  about: async (terminal: Terminal) => {
    await commands.cat(terminal, ["about.txt"]);
  },

  projects: async (terminal: Terminal) => {
    terminal.writeln("");
    terminal.writeln("\x1b[1;36m  My Projects\x1b[0m");
    terminal.writeln("  ═══════════════════════════════════════════════");
    terminal.writeln("");
    for (const [index, proj] of PORTFOLIO.projects.entries()) {
      terminal.writeln(
        `  \x1b[1;33m${index + 1}. ${proj.name}\x1b[0m ${proj.tag ? `\x1b[32m[${proj.tag}]\x1b[0m` : ""}`,
      );
      terminal.writeln(`     ${proj.desc}`);
      terminal.writeln(`     \x1b[90m${proj.techStack}\x1b[0m`);
      if (proj.url) terminal.writeln(`     \x1b[34m${proj.url}\x1b[0m`);
      terminal.writeln("");
    }
  },

  skills: async (terminal: Terminal) => {
    terminal.writeln("");
    terminal.writeln("\x1b[1;36m  Technical Skills\x1b[0m");
    terminal.writeln("  ═══════════════════════════════════════════════");
    terminal.writeln("");

    const categories = [
      { label: "Languages", data: PORTFOLIO.skills.languages },
      { label: "Frontend", data: PORTFOLIO.skills.frontend },
      { label: "Backend & Tools", data: PORTFOLIO.skills.backend },
      { label: "Embedded", data: PORTFOLIO.skills.embedded },
      { label: "OS & Environment", data: PORTFOLIO.skills.osEnv },
    ];

    for (const cat of categories) {
      terminal.writeln(`  \x1b[1;33m${cat.label}:\x1b[0m`);
      terminal.writeln(`    ${cat.data.join(" • ")}`);
      terminal.writeln("");
    }
  },

  contact: async (terminal: Terminal) => {
    await commands.cat(terminal, ["contact.txt"]);
  },

  cmatrix: async (terminal: Terminal) => {
    // Clear any existing matrix effect
    if (activeMatrixEffect) {
      activeMatrixEffect();
      activeMatrixEffect = null;
    }

    terminal.writeln("Starting Matrix effect... Press any key to exit.");

    // Start a new matrix effect
    activeMatrixEffect = runMatrixEffect(terminal);

    // Set up exit handler
    const exitHandler = terminal.onKey(() => {
      // Stop matrix effect on any keypress
      if (activeMatrixEffect) {
        activeMatrixEffect();
        activeMatrixEffect = null;
      }

      // Remove this handler
      exitHandler.dispose();

      // Clear terminal and restore prompt
      terminal.clear();
      terminal.write("Matrix effect terminated.\r\n");
    });
  },

  fastfetch: async (terminal: Terminal) => {
    const info = getSystemInfo();

    terminal.clear();

    terminal.writeln("");
    terminal.writeln(
      `\x1b[36m           .-------------------------:\x1b[0m                    \x1b[1;32m${info.user}\x1b[0m`,
    );
    terminal.writeln(
      "\x1b[36m          .+=========================.\x1b[0m                    \x1b[1;37m-----------------\x1b[0m",
    );
    terminal.writeln(
      `\x1b[36m         :++===++==================-\x1b[0m       \x1b[36m:++-\x1b[0m           \x1b[1;37mOS:\x1b[0m ${info.os}`,
    );
    terminal.writeln(
      `\x1b[36m        :*++====+++++=============-\x1b[0m        \x1b[36m.==:\x1b[0m           \x1b[1;37mHost:\x1b[0m ${info.host}`,
    );
    terminal.writeln(
      `\x1b[36m       -*+++=====+***++==========:\x1b[0m                        \x1b[1;37mKernel:\x1b[0m ${info.kernel}`,
    );
    terminal.writeln(
      `\x1b[36m      =*++++========------------:\x1b[0m                         \x1b[1;37mUptime:\x1b[0m ${info.uptime}`,
    );
    terminal.writeln(
      `\x1b[36m     =*+++++=====-\x1b[0m                     \x1b[36m...\x1b[0m                \x1b[1;37mPackages:\x1b[0m ${info.packages}`,
    );
    terminal.writeln(
      `\x1b[36m   .+*+++++=-===:\x1b[0m                    \x1b[36m.=+++=:\x1b[0m              \x1b[1;37mShell:\x1b[0m ${info.shell}`,
    );
    terminal.writeln(
      `\x1b[36m  :++++=====-==:\x1b[0m                     \x1b[36m-*****+\x1b[0m              \x1b[1;37mDisplay 1:\x1b[0m ${info.displays[0]}`,
    );
    terminal.writeln(
      `\x1b[36m :++========-=.\x1b[0m                      \x1b[36m.=+**+.\x1b[0m              \x1b[1;37mDisplay 2:\x1b[0m ${info.displays[1]}`,
    );
    terminal.writeln(
      `\x1b[36m.+===========-.x1b[0m                          \x1b[36m.\x1b[0m                 \x1b[1;37mDE:\x1b[0m ${info.de}`,
    );
    terminal.writeln(
      `\x1b[36m :+++++++====-\x1b[0m                                \x1b[36m.--==-.     \x1b[0m \x1b[1;37mWM:\x1b[0m ${info.wm}`,
    );
    terminal.writeln(
      `\x1b[36m  :++==========.\x1b[0m                             \x1b[36m:+++++++:\x1b[0m    \x1b[1;37mCPU:\x1b[0m ${info.cpu}`,
    );
    terminal.writeln(
      `\x1b[36m   .-===========.\x1b[0m                            \x1b[36m=*****+*+\x1b[0m    \x1b[1;37mGPU:\x1b[0m ${info.gpu}`,
    );
    terminal.writeln(
      `\x1b[36m    .-===========:\x1b[0m                           \x1b[36m.+*****+:\x1b[0m    \x1b[1;37mMemory:\x1b[0m ${info.memory}`,
    );
    terminal.writeln(
      `\x1b[36m      -=======++++:::::::::::::::::::::::::-:  .---:\x1b[0m      \x1b[1;37mLocale:\x1b[0m ${info.locale}`,
    );
    terminal.writeln("");
    terminal.writeln("");
  },

  // Alias for fastfetch
  neofetch: async (terminal: Terminal) => {
    await commands.fastfetch(terminal);
  },

  // Open apps from terminal
  open: async (terminal: Terminal, args: string[] = []) => {
    if (args.length === 0) {
      terminal.writeln("Usage: open <app>");
      terminal.writeln("Available apps: music, games, about, resume, files");
      return;
    }

    const app = args[0].toLowerCase();
    switch (app) {
      case "music":
        terminal.writeln("Opening Music Player...");
        window.dispatchEvent(
          new CustomEvent("terminal-open-app", { detail: { app: "music" } }),
        );
        break;
      case "games":
      case "arcade":
        terminal.writeln("Opening Games Explorer...");
        window.dispatchEvent(
          new CustomEvent("terminal-open-app", { detail: { app: "games" } }),
        );
        break;
      case "tetris":
        terminal.writeln("Launching Tetris...");
        window.dispatchEvent(
          new CustomEvent("terminal-open-app", {
            detail: { app: "game", gameId: "tetris", title: "Tetris" },
          }),
        );
        break;
      case "snake":
        terminal.writeln("Launching Snake...");
        window.dispatchEvent(
          new CustomEvent("terminal-open-app", {
            detail: { app: "game", gameId: "snake", title: "Snake" },
          }),
        );
        break;
      case "flappy":
      case "flappy-bird":
        terminal.writeln("Launching Flappy Bird...");
        window.dispatchEvent(
          new CustomEvent("terminal-open-app", {
            detail: {
              app: "game",
              gameId: "flappy-bird",
              title: "Flappy Bird",
            },
          }),
        );
        break;
      case "2048":
        terminal.writeln("Launching 2048...");
        window.dispatchEvent(
          new CustomEvent("terminal-open-app", {
            detail: { app: "game", gameId: "2048", title: "2048" },
          }),
        );
        break;
      case "about":
        terminal.writeln("Opening About window...");
        window.dispatchEvent(
          new CustomEvent("terminal-open-app", { detail: { app: "about" } }),
        );
        break;
      case "resume":
        terminal.writeln("Opening Resume...");
        window.dispatchEvent(
          new CustomEvent("terminal-open-app", { detail: { app: "resume" } }),
        );
        break;
      case "files":
        terminal.writeln("Opening File Manager...");
        window.dispatchEvent(
          new CustomEvent("terminal-open-app", { detail: { app: "files" } }),
        );
        break;
      default:
        terminal.writeln(`Unknown app: ${app}`);
        terminal.writeln(
          "Available apps: music, games, tetris, snake, flappy, 2048, about, resume, files",
        );
    }
  },

  // Dedicated game launchers
  games: async (terminal: Terminal) => {
    terminal.writeln("Opening Games Explorer...");
    window.dispatchEvent(
      new CustomEvent("terminal-open-app", { detail: { app: "games" } }),
    );
  },

  tetris: async (terminal: Terminal) => {
    terminal.writeln("Launching Tetris... 🧱");
    window.dispatchEvent(
      new CustomEvent("terminal-open-app", {
        detail: { app: "game", gameId: "tetris", title: "Tetris" },
      }),
    );
  },

  snake: async (terminal: Terminal) => {
    terminal.writeln("Launching Snake... 🐍");
    window.dispatchEvent(
      new CustomEvent("terminal-open-app", {
        detail: { app: "game", gameId: "snake", title: "Snake" },
      }),
    );
  },

  flappy: async (terminal: Terminal) => {
    terminal.writeln("Launching Flappy Bird... 🐦");
    window.dispatchEvent(
      new CustomEvent("terminal-open-app", {
        detail: { app: "game", gameId: "flappy-bird", title: "Flappy Bird" },
      }),
    );
  },

  "2048": async (terminal: Terminal) => {
    terminal.writeln("Launching 2048... 🔢");
    window.dispatchEvent(
      new CustomEvent("terminal-open-app", {
        detail: { app: "game", gameId: "2048", title: "2048" },
      }),
    );
  },

  // Show current date/time
  date: async (terminal: Terminal) => {
    const now = new Date();
    terminal.writeln(now.toString());
  },

  // Show current user
  whoami: async (terminal: Terminal) => {
    terminal.writeln(PORTFOLIO.identity.username);
  },

  // System information
  uname: async (terminal: Terminal, args: string[] = []) => {
    if (args.includes("-a")) {
      terminal.writeln("Linux cachyos 6.14.4-2-cachyos x86_64 GNU/Linux");
    } else {
      terminal.writeln("Linux");
    }
  },

  // Command history (placeholder — actual history is managed by Terminal.tsx)
  // Easter Eggs
  coffee: async (terminal: Terminal) => {
    terminal.writeln("\r\n  \x1b[1;33mEnjoy your coffee! ☕\x1b[0m");
    window.dispatchEvent(
      new CustomEvent("terminal-easter-egg", { detail: { type: "coffee" } }),
    );
  },

  rain: async (terminal: Terminal) => {
    terminal.writeln("\r\n  \x1b[1;34mIt's starting to rain... 🌧️\x1b[0m");
    window.dispatchEvent(
      new CustomEvent("terminal-easter-egg", { detail: { type: "rain" } }),
    );
  },

  chill: async (terminal: Terminal) => {
    terminal.writeln("\r\n  \x1b[1;35mSetting the mood... 🎧✨\x1b[0m");
    window.dispatchEvent(
      new CustomEvent("terminal-easter-egg", { detail: { type: "chill" } }),
    );
  },
};
