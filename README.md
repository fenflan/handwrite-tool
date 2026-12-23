# handwrite-tool · 手写稿生成

Single-file, offline, zero-install tool that turns typed text into a
handwritten-looking page. Open `index.html` in any browser — no server,
no build, no upload. Your text never leaves the machine.

单文件、离线、零安装：浏览器打开 `index.html` 即可把文字变成手写稿。
文字只在本机渲染，不上传。

## Features / 功能

- Per-character random jitter — rotation, baseline drift, size and ink
  density vary per glyph, seeded so the same seed reproduces the same page
  （逐字随机扰动：旋转、基线漂移、大小、墨色浓度；种子可复现）
- Paper styles: ruled / grid / plain; ink colors incl. blue-black ballpoint
  （横线 / 方格 / 白纸；蓝黑圆珠笔等墨色）
- Export PNG or PDF, zero dependencies （导出 PNG / PDF，零依赖）
- Bring your own font file (.ttf/.otf/.woff2), loaded locally via FontFace
  （自备字体文件，本地加载）

## Fonts & licensing / 字体与授权

**This repo ships no font files.** It uses system fonts by name, or a font
file you supply yourself. Only use fonts you have the right to use.

**本仓库不打包任何字体文件。** 工具按名字调用系统字体，或加载你自备的
字体文件；请确认你对所用字体拥有使用权。

Recommended open-licensed handwriting fonts (SIL OFL 1.1, free to use and
redistribute), downloadable from Google Fonts, then upload in the tool:

推荐的开源授权手写字体（SIL OFL 1.1，可自由使用与再分发），
从 Google Fonts 下载后在工具里上传：

- 马善政体 Ma Shan Zheng — Chinese brush handwriting
- 之芒行书 Zhi Mang Xing — Chinese running script
- 龙藏体 Long Cang — Chinese handwriting
- Caveat — Latin handwriting

Note: many popular Chinese "student handwriting" fonts circulating online
have unclear or personal-use-only licenses. This project deliberately does
not bundle them; if you have a licensed copy, upload it yourself.

注意：网上流传的很多中文「学生手写体」授权不明或仅限个人使用，
本项目不打包这类字体；你有合法副本可自行上传使用。

## How it differs / 与同类工具的区别

| | handwrite-tool | Panache | PenMimic |
|---|---|---|---|
| Form | single HTML file | desktop app (Rust/Flutter) | Python library |
| Install | none, open in browser | download per platform | pip + OpenCV |
| Fonts | BYO / system, none bundled | built-in | your own scanned letters |
| License | MIT | AGPL-3.0 | MIT |
| Scope | text → page, CJK-first | text/LaTeX/tables/circuits, MCP | Latin letters from template photos |

Panache is far more powerful (equations, tables, paper photos, MCP);
PenMimic clones *your own* Latin handwriting from a scanned template.
handwrite-tool is the lightweight end: one file, works offline anywhere,
CJK ballpoint-style pages in seconds.

## Usage / 用法

Open `index.html`, type, tweak size/jitter/seed, export PNG/PDF.
打开 `index.html`，输入文字，调字号/扰动/种子，导出即可。

## License

MIT. Fonts are not included and keep their own licenses.

## Bundled fonts / 内置字体

Six Chinese handwriting fonts are bundled in `fonts/` (woff2, lazy-loaded —
the browser downloads only the one you pick, ~0.9–3.3 MB each, ~14 MB total).
All are SIL OFL 1.1; license texts in `licenses/`, sources at Google Fonts:

| Font | File | Size |
|---|---|---|
| 马善政体 Ma Shan Zheng | MaShanZheng-Regular.woff2 | 3.25 MB |
| 龙藏体 Long Cang | LongCang-Regular.woff2 | 2.95 MB |
| 站酷小薇 ZCOOL XiaoWei | ZCOOLXiaoWei-Regular.woff2 | 2.63 MB |
| 刘建毛草 Liu Jian Mao Cao | LiuJianMaoCao-Regular.woff2 | 2.34 MB |
| 之芒行书 Zhi Mang Xing | ZhiMangXing-Regular.woff2 | 2.30 MB |
| 站酷快乐体 ZCOOL KuaiLe | ZCOOLKuaiLe-Regular.woff2 | 0.87 MB |

Each covers the GB2312 set (6,763 Han characters). You can still upload your
own font file; it is loaded locally and never uploaded anywhere.
