# Terminal portfolio

A portfolio website that behaves like a small Linux desktop: a terminal that takes commands, windows you can drag and resize, and a few games.

![The portfolio desktop with a terminal window showing the help listing](public/screenshot.jpg)

- **A terminal** with `help`, `about`, `projects`, `ls`, `cat`, `fastfetch`, `cmatrix` and more
- **Windows** that move, resize, minimise and wobble
- **Four games:** Snake, Tetris, 2048 and Flappy Bird
- **A music player, file manager and résumé viewer**
- **Themes and wallpapers** you can switch

## Run it

```bash
git clone https://github.com/AtelierMizumi/terminal-portfolio.git
cd terminal-portfolio
npm install
npm run dev
```

Open <http://localhost:3000>.

## Make it yours

| To change | Edit |
|---|---|
| What the commands print | `src/utils/commands.ts` |
| Window behaviour | `src/components/WindowManager.tsx` |
| Wallpapers | `src/components/BackgroundSelector.tsx` and `public/background/` |
| Themes | `src/components/theme-provider.tsx` |

Built with Next.js, TypeScript, Tailwind CSS, xterm.js and Framer Motion.

My current site is [minhthuan.dev](https://minhthuan.dev/). The old deployment of this one is offline.

## License

[MIT](LICENSE.md)
