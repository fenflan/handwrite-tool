# handwrite-tool · 手写稿生成

Offline, zero-install tool that turns typed text into a handwritten-looking
page. Open `index.html` in any browser — no server, no build, no upload.
Your text never leaves the machine. Six open-licensed Chinese handwriting
fonts are bundled in `fonts/` (see below); you can also use a system font
or upload your own font file.

离线、零安装：浏览器打开 `index.html` 即可把文字变成手写稿，不需要服务器
和构建，文字只在本机渲染、不上传。仓库内置六款开源授权中文手写字体
（见下），也可改用系统字体或上传自备字体文件。

## Features / 功能

- Six bundled SIL OFL 1.1 Chinese handwriting fonts, lazy-loaded — the
  browser downloads only the one you pick （内置六款 OFL 中文手写体，
  按需加载，只下载选中的那款）
- Per-character random jitter — rotation, baseline drift, size and ink
  density vary per glyph, seeded so the same seed reproduces the same page;
  text is split into grapheme clusters, so combining accents and emoji
  sequences are jittered whole, never torn apart; tabs indent to tab
  stops and Unicode line/paragraph separators break lines, so pasted
  text keeps its layout; closing punctuation never starts a line — it
  hangs past the margin, CJK kinsoku style — and opening punctuation
  never ends one, wrapping with the character it opens; Latin/digit
  words wrap whole instead of tearing at the margin
  （逐字随机扰动：旋转、基线漂移、大小、墨色浓度；种子可复现；按字素簇
  切分，组合音标与 emoji 序列整体扰动、不拆散；制表符按制表位缩进、
  Unicode 行/段分隔符断行，粘贴文本不丢排版；闭合标点不落行首，
  按中文禁则悬挂在行尾；开标点不落行尾，随所引文字一起换行；
  英文/数字词整词换行、不在行尾拆词）
- Paper styles: ruled / grid / plain; ink colors incl. blue-black ballpoint
  （横线 / 方格 / 白纸；蓝黑圆珠笔等墨色）
- Export PNG or PDF, zero dependencies （导出 PNG / PDF，零依赖）
- Single A4 page: text that overflows the page is flagged in the UI
  instead of being silently cut from the export
  （单页 A4：文字超出页面会明确提示，不会静默截断导出）
- Bring your own font file (.ttf/.otf/.woff2), loaded locally via FontFace
  （自备字体文件，本地加载）

## Bundled fonts & licensing / 内置字体与授权

Six Chinese handwriting fonts are bundled in `fonts/` (woff2, ~0.9–3.3 MB
each, ~14 MB total). All six are licensed under the SIL Open Font License
1.1; the full license text for each font is in `licenses/`, and the fonts
come from Google Fonts. Each covers the full GB2312 set (6,763 Han
characters).

仓库在 `fonts/` 内置六款中文手写字体（woff2，每款约 0.9–3.3 MB，
合计约 14 MB）。六款均为 SIL OFL 1.1 授权，每款的许可证原文在
`licenses/` 目录，字体源自 Google Fonts；每款均覆盖 GB2312 全部
6,763 个汉字。

| Font | File | Size | License text |
|---|---|---|---|
| 马善政体 Ma Shan Zheng | MaShanZheng-Regular.woff2 | 3.25 MB | licenses/OFL-mashanzheng.txt |
| 龙藏体 Long Cang | LongCang-Regular.woff2 | 2.95 MB | licenses/OFL-longcang.txt |
| 站酷小薇 ZCOOL XiaoWei | ZCOOLXiaoWei-Regular.woff2 | 2.63 MB | licenses/OFL-zcoolxiaowei.txt |
| 刘建毛草 Liu Jian Mao Cao | LiuJianMaoCao-Regular.woff2 | 2.34 MB | licenses/OFL-liujianmaocao.txt |
| 之芒行书 Zhi Mang Xing | ZhiMangXing-Regular.woff2 | 2.30 MB | licenses/OFL-zhimangxing.txt |
| 站酷快乐体 ZCOOL KuaiLe | ZCOOLKuaiLe-Regular.woff2 | 0.87 MB | licenses/OFL-zcoolkuaile.txt |

The bundled fonts are **not** covered by this project's MIT license — they
keep their own OFL 1.1 terms (see `licenses/`). If you redistribute this
repo, keep the font files together with their license texts.

内置字体**不**适用本项目的 MIT 许可证，仍按各自的 OFL 1.1 条款授权
（见 `licenses/`）；再分发本仓库时请保留字体文件及其许可证原文。

Note: many popular Chinese "student handwriting" fonts circulating online
have unclear or personal-use-only licenses. This project deliberately does
not bundle those; if you have a licensed copy, upload it yourself in the
tool — it is loaded locally and never uploaded anywhere. Only use fonts
you have the right to use.

注意：网上流传的很多中文「学生手写体」授权不明或仅限个人使用，
本项目不打包这类字体；你有合法副本可在工具里自行上传，文件只在本地
加载、不上传。请确认你对所用自备字体拥有使用权。

## How it differs / 与同类工具的区别

| | handwrite-tool | Panache | PenMimic |
|---|---|---|---|
| Form | single HTML file + bundled fonts | desktop app (Rust/Flutter) | Python library |
| Install | none, open in browser | download per platform | pip + OpenCV |
| Fonts | six bundled OFL fonts + BYO / system | built-in | your own scanned letters |
| License | MIT (code); fonts OFL 1.1 | AGPL-3.0 | MIT |
| Scope | text → page, CJK-first | text/LaTeX/tables/circuits, MCP | Latin letters from template photos |

Panache is far more powerful (equations, tables, paper photos, MCP);
PenMimic clones *your own* Latin handwriting from a scanned template.
handwrite-tool is the lightweight end: open one page, works offline
anywhere, CJK ballpoint-style pages in seconds.

## Usage / 用法

Open `index.html`, pick a bundled font (or upload your own), type, tweak
size/jitter/seed, export PNG/PDF.
打开 `index.html`，选一款内置字体（或上传自备字体），输入文字，
调字号/扰动/种子，导出即可。

Keep `index.html` next to the `fonts/` folder so the bundled fonts load;
without it, the system-font and upload options still work.
请保持 `index.html` 与 `fonts/` 目录同级，内置字体才能加载；
没有 `fonts/` 时系统字体与上传自备字体仍可使用。

## Development / 开发校验

Zero-dependency checks (also run in CI):

```sh
python3 tools/check_repo.py   # README / LICENSE / fonts / licenses consistency
node tools/test_index.mjs     # font loading, upload failure, seeded jitter
```

## License

Code and documentation: MIT (see `LICENSE`). The six bundled fonts in
`fonts/` are SIL OFL 1.1, with license texts in `licenses/` — they are
not covered by the MIT license.
