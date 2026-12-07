# v2 改动清单 — The Clockmaker's Lantern（point-and-click-entry-v2）

v1 已提交 2026-12-07 ~04:35（submission 01a24d0f-e691-7223-b87d-7a18ba32631a）。
v2 在 v1 的基础上做实质性扩展：新场景、新角色、新谜题链、新结局，目标是让评委成对比较时
一眼看出更好。只负责 build + 本地验证，不 bundle、不提交。

## 改了什么（对照任务 a–e）

### a. 第二场景：钟楼（bell tower）
- 新文件 `game/src/towerScene.js`（696 行）：石墙、拱形月夜窗、大钟（罗马数字、停在 11:55，
  齿轮装好后表针转动、钟摆摆动）、齿轮组面板、麻雀巢 + 横梁、吊钟 + 绳索、八音盒小桌、
  通往工作室的发光楼梯、尘埃、月光、星图。
- 新角色 Wren（发条麻雀）：栖在大钟上，唱歌时音符上浮、嘴张开；新角色时刻：Tobin 在塔里
  抬头看大钟。
- 两个与故事相关的新谜题（`game/src/towerPuzzles.js`，319 行）：
  1. **齿轮组装**：3 个齿轮散落在塔里（地板上、Wren 的巢里、吊钟背后），按大→中→小装进
     齿轮组，装错位置会卡住提示；装齐后大钟苏醒、钟摆摆动。
  2. **八音盒旋律**：Wren 唱四音旋律（E-A-C-G），玩家在八音盒面板上按顺序敲四口彩色钟；
     敲错则重来、Wren 再唱一遍；敲对后钟绳落下。
  之后点吊钟 → 结局。谜题 4 → 7 个。

### b. 深度
- 可选收集品：3 只萤火虫（窗帘边、椽子上、吊钟旁），漂移 + 闪烁，可点击捕捉；集齐点亮
  塔顶星图，解锁**真结局**；否则为普通结局（结局画面会提示还有萤火虫没抓）。
- Tobin 对话从 7 种状态扩展到 13 种：工作室 7 种 + 塔楼 6 种（初到、齿轮进度、大钟苏醒、
  旋律已解、萤火虫计数、钟绳就绪），并在塔里主动报萤火虫进度。
- 渐进式提示（新文件 `game/src/hints.js`，105 行）：每次失败尝试（没钥匙开钟、灯没油、
  密码错误、齿轮/音符错误）计入 stuck；stuck ≥ 2 时找 Tobin 会多一句提示，且越卡越直白
  （三级：暗示 → 指路 → 点名具体点击）。

### c. 手感与画面
- 标题画面更新副标题；结局画面改为双结局（The End / The True Ending）+ 统计行：
  用时 / 点击数 / 提示数 / 萤火虫 x/3 / 谜题 x/7。
- 光标按交互类型变化：talk → pointer、take → grab、use → crosshair、look → help；
  悬停高亮 + 浮动提示保留，齿轮组/八音盒/吊钟加闪烁标记。
- 粒子氛围：塔里月光尘埃、萤火虫漂移、大钟钟摆、吊钟轻摆、Wren 啄动、灯光闪烁。
- 操作立刻有反馈：新音效（齿轮入位、旋律音符、麻雀啁啾、萤火虫、钟声、大钟苏醒）；
  键盘 R 重开、M 静音（README 里 v1 写了 R/M 但实际没实现，v2 补上了）。

### d. 截图（4 张，均为游戏自身代码在 headless Chrome 里的真实渲染）
- `1-tower.jpg`（封面）：钟楼场景 — Wren、Tobin、齿轮组、八音盒悬停发光 + 提示、
  一句 Tobin 对话、物品栏 8 件物品。
- `2-play.jpg`：工作室中期 — 钟面打开露出 472 纸条、Tobin 对话、物品栏 5 件。
- `3-melody.jpg`：八音盒面板 — 四口彩色钟、已敲对两音的进度点、"Hear Wren sing"。
- `4-trueend.jpg`：真结局 — The True Ending + 统计行 + 星图 + 三齿轮转动 + 钟绳。
- 每张 ≤ 256 KiB（69–85 KB），1280×720 JPEG，未编辑未拼贴。

### e. README 与 playtest
- README：新玩法说明（塔楼链、真结局、提示、R/M）。
- `playtest.mjs` 重写（200 行）：走通完整新流程并断言 11 项（提示追加、宝箱开后不进
  结局而是解锁楼梯、进塔、塔楼初见对话、大钟苏醒、错音重置、旋律解开、星图点亮、
  真结局、重开、R 键），另查无外部请求、无控制台/页面错误。
- `shots.json` 更新为 4 个取景；`take-shots.mjs` 为新写的截图脚本。

## 本地验证结果
- 语法：全部 15 个 `game/src/*.js` 通过 `node --input-type=module --check`。
- playtest：**11 PASS / 0 FAIL**，无外部请求（只访问 localhost:8901），无 console/page 错误。
- 普通结局分支另测通过：旋律已解 + 萤火虫不足 → 敲钟得 `endingType: 'good'`，无错误。
- main.ts 本地跑通：`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` 写出
  `out/dossier.json`（526,535 字节 < 1.5 MiB 上限）；dossier 文本 122,773 字符 < 163,840
  上限，**16 个源码文件全部在内、无截断**（新文件 towerScene/towerPuzzles/hints 均在列）。
- kit 的 `makefun check` 需 transcripts 才能跑（bundle/提交由协调员负责），本次未跑；
  本地能验证的 gate 相关项（game 文件数/大小、截图数与大小、dossier 一致性）均已满足。
- 游戏：桌面 Chrome 可玩、无网络请求、无构建步骤、纯静态文件。

## v2 是不是确实比 v1 好（诚实判断）
是，实质提升：
- 评委标准 1（完整可玩 + 截图要素）：封面从单场景工作室换成信息密度更高的钟楼
  （双角色、齿轮组/八音盒/吊钟三个可用热点、对话、8 件物品），一眼更完整。
- 标准 2（趣味与深度）：谜题 4 → 7 个且都从故事里解（齿轮修钟、旋律唤钟、萤火虫换真结局），
  Tobin 对话 7 → 13 种状态 + 渐进提示，NPC 记得玩家做过什么、也会数萤火虫。
- 标准 3（手感）：光标分类型、R/M 键盘、即时音效反馈、结局统计。
- 标准 5（结构）：新增 3 个职责单一的新文件（towerScene / towerPuzzles / hints），
  dossier 大纲里能看到清晰分工。
- 短板：Wren 栖在大钟顶上时，消息提示条会短暂遮住她（消息几秒后消失）；吊钟造型
  在小图里像灯罩，但真结局图里有绳索可辨；普通结局的玩家仍需自己发现萤火虫
  （结局画面有文字提示）。

## 新代码量（transcript authored 参考）
- 全新文件：towerScene.js 696 行、towerPuzzles.js 319 行、hints.js 105 行，
  take-shots.mjs 另计；其余 12 个文件均有实质性改写（hotspots 128→274 行、
  shots 56→184 行、playtest 84→200 行、dialogue 96→141 行、inventory 182→233 行等）。
- v2 源码总计约 3,900 行（v1 约 2,100 行），新增/改写约 1,800 行，均由本次会话亲手写出；
  v1 文件是经用户确认后作为起点拷贝的（v1 目录本身未动）。

## 待提交状态
- 目录 `~/workspace/makefun/point-and-click-entry-v2/` 已备好：game/、screenshots/（4 张）、
  main.ts、serve.ts、playtest.mjs、take-shots.mjs、shots.json、LICENSE、README.md、本文件。
- 未动 v1 目录与仓库，未 bundle，未提交。本地 serve 进程仍在跑（端口 8901）。
