# 开发进度

更新日期：2026-12-04

| 任务 | 状态 | 记录 |
|---|---|---|
| 立项归档 | PASS | 独立私有仓库建立；原始立项书与技术调研索引已提交 |
| NS-00 | DOING | 固定旧版 cee5ebe；已审阅部分 guard/schema 和前端源码；权属及参考仓库逐项审计待完成 |
| NS-01 | DOING | 原生 Web 工作台、资源编辑、样例、旧版蓝白视觉已实现；浏览器验收待完成 |
| NS-02 | DOING | 基础契约、角色场景编辑、JSON 导入校验已实现；版本回滚待实现 |
| NS-03 | TODO | 模板生成与结构化 AI |
| NS-04 | DOING | 初版确定性贪心调度与资源约束；隔离 JS 回归通过，完整实验待完成 |
| NS-05 | DOING | SVG 示意分镜、排序、显式状态检查；自由构图与影响传播待完成 |
| NS-06 | DOING | 手机清单、CSV、浏览器打印入口；实际下载和打印待 E2E |
| NS-07 | DOING | localStorage 单项目与 JSON 备份；素材登记和 IndexedDB 待实现 |
| NS-08 | TODO | 粗剪、字幕、导出实验 |
| NS-09 | TODO | 可选 AI 创作辅助 |
| NS-10 | TODO | 真实或明确标记的模拟拍摄 |
| NS-11 | DOING | 19 个回归用例隔离执行通过；真实浏览器、Node runner、性能与发布验收尚未运行 |

## 初始记录

- 完成：独立项目本地 Git 初始化、远程私有仓库 main 初始化与立项文件归档。
- 待办：冻结旧项目版本、审计源码与许可、执行最小约束求解实验。
- 未运行：应用构建、单元测试、E2E、实际拍摄；暂无软件实现。
- 外部事项：参赛规则、旧项目授权、第三方许可、真实拍摄参与者。

## 2026-12-04 开发与视觉迭代

- `ab67ad0`：资源检查及排程；`33cdc2e`：交互；`9c29036`：导入与连续性；`2e8a4c5`：迁移旧版蓝白视觉；`3f1c77e`：19 项回归用例。
- 从远程读取 core/document/test 源码，去掉模块 import/export 声明，使用隔离 JavaScript 环境及轻量断言执行同一批测试体：19 PASS / 0 FAIL。app.js 静态语法解析 PASS。未实际执行 node --test，未执行真实浏览器 E2E。
- 示例：预算 200 元、成本 28 元、180 秒、4/4 镜头成功安排，0 个资源校验错误。仅示例，不代表真实拍摄或授权。
- 当前用原生 ES 模块和静态服务以减少依赖；React/TypeScript/IndexedDB 是后续评估方向，不是已实现特性。
- 仍需浏览器、移动端、导出、跨页未保存编辑及存储故障等验收。P0 未完成。

## 分镜交互组件与浏览器预览

- 新增二维俯视机位构图：人物、相机、道具、灯光位置，拖拽及键盘微调、旋转、移除；镜头锁定和已拍摄状态阻断自动构图修改。
- 同一组件接入主工作台；独立 `preview.html` 可直接本地打开。预览的其他页面导航仅展示布局，预算/时长为示例数据。
- 本地 Chromium/Playwright 通过 set_content 渲染预览 HTML：拖拽、加道具、旋转、锁定、解锁、撤销、镜头切换、JSON 下载、390px 视口无横向溢出；无 pageerror。浏览器策略阻止直接 URL 与文件导航，因此未验证刷新持久化及主站完整 E2E。
- 仍待：多场景自由构图的缩略图联动、真实摄影机光学投影、完整项目和存储回归；新故事与素材模块尚需端到端验收。

## 前端重设计（用户评审不通过）

旧版二维分镜 UI 判定失败，不再作为产品验收基线。重新研究影视预演与三维相机、剪辑轨、关键帧；新增独立帧内核，12项隔离 JS 回归通过。详见 docs/previs-redesign.md。Three.js 渲染、动态 UI 及浏览器尚未集成或验收。

## 三维预演实现

- 18 个 CC0 GLB 与固定上游 Git 哈希一致；Three.js r180 与加载器、Meshopt、骨架工具已本地入库。
- f23c4ce：独立 previs.html、真实 SkinnedMesh、AnimationMixer、三镜头相机、两人动作轨、焦距和自由视角。主工作台仅链接此独立示例，未实现项目剧本映射。
- 8 项隔离 JS 测试 PASS（336帧、相机切换、根位置移动、切镜连续性、全帧动作覆盖、混合权重、混合结束、摄影机位置变化），renderer/player 静态语法解析 PASS。未运行实际 WebGL、未验证模型变形/朝向/脚滑。坐下起身资产已入库但示例尚未编排。
- 本地容器 DNS 无法访问 GitHub，未能拉取私有仓库大文件执行 Chromium；不将静态检查当浏览器验收。

## 浏览器验收与场景扩展

- d12c31f：run 47300474410，Node 31/31、Chromium 6项 PASS、零错误；artifact 15822209503 含真实截图与报告。未完成整站验收。
- 新增四种程序化场景、场地匹配、动作拆分与同一原始动作内边界微调、持久化与锁定保护。7项新增隔离模块测试通过；新版浏览器待 CI。未实现精确场景重建、道具IK及自由关键帧拖拽。

## 预演编辑集成

- 接入真实骨骼接触辅助：按坐姿显示座椅并修正骨盆高度、拾取动作显示道具及手部跟随；实验性 CCD，不保证无穿模、无脚滑。
- 双人中近景正反打、位置/焦距关键帧及保存恢复、拖动关键帧、拆分后动作片段边缘拖动。使用镜头备注优先识别动作。
- 前一版 a069276 run 47301818584 成功。此版扩充浏览器用例及 3 项摄影机 Node 测试，结果以新 CI 为准。

## 真实验收与运动校准

- 629f199：run 47302433854，Node 42/42，Chromium 9 项 PASS，零运行错误，artifact 15825347848。截图暴露桌面时间轴截断及编辑后缩略图陈旧。
- 新增真实骨骼步态采样估计步幅、根据路径距离驱动周期、有限垂直足底修正；非完整脚部 IK 或物理碰撞，不保证无脚滑。动作替换仍保留原始空间路径，需后续独立运动路径编辑。
- 更新桌面编辑布局、修改后相机缩略图刷新、关键帧原子修改/联合移动、恢复验收与3项步态逻辑测试。新版结果以 CI 实际日志为准。

## 2026-12-06 集成冲刺

- 58e9f39 的 CI run 47608649546 因桌面 seek 控件越出窗口失败，之前的8项 WebGL 操作已通过；本次保留原断言、修复轨道滚动布局。
- 增加独立本地粗剪编辑器、媒体重连、剪切点与字幕、JSON/CSV/SRT/VTT、FFmpeg MP4/360p 代理脚本；等待整站及编码实测。媒体指纹为首尾采样，不是全文件哈希。

## 官网风格与实际 Pages 体验修正

用户报告已发布页面未见三维效果，旧前端评审不通过。读取 SKY Workbench README 指定官网 scientific-workbench-beta 的 index.html、assets/site.css 和 releases/4.0/index.html；采用其米白、森林绿、衬线标题、细线和非卡片化版式。首页直接使用同一个真实 WebGL 渲染器，不再要求先建项目才能发现预演。旧项目工作台移至 studio.html，旧二维机位图折叠为辅助。Pages 实际运行的是分支 Jekyll 部署；添加 .nojekyll 并同步手动部署文件列表。当前无法访问公开网站，不将 Jekyll 视为已证实的渲染失败原因。新增 Pages 子路径首页 WebGL 与工作台入口测试；新 CI 结果待核验。

## 统一前端重建（用户第二次评审不通过后）

依据用户要求采用 scientific-workbench-beta 官网布局、衬线标题、分隔线、页面导航和文档式侧栏，恢复旧 novel2script-ai/frontend/src/styles.css 的原始五色。四个入口统一加载 src/design.css，不再加载先前互相覆盖的 site.css/style.css/previs.css/cut.css/board-editor.css。保持旧业务模块与项目数据；三维渲染仍用真实 Three.js，分镜参数删除静态假人物缩略图，二维编辑作为辅助。新增首页/工作台/项目/分镜/粗剪截图、四页面导航与单样式回归断言。本次前端视觉验收以实际浏览器及用户评价为准，不能以单测代替。

## 人机交互复审

5d292e1 的 Pages 发布成功，CI 失败（13项检查通过，粗剪空容器可见性超时）。审阅实际 project/boards/desktop/failure 截图发现：工作台滚动丢失导航、全部资源编辑表单摊开、重复保存、状态色残留、分镜到预演割裂、空粗剪无引导。新版本改为对象选择/单编辑器、明确保存和取消、未保存离开保护、禁用无效操作、当前项目内嵌真实预演、折叠高级摄影机参数、点击动作轨同步角色选择、空状态、去除 UI 绿和示例绿色材质。仍保留真实错误红色/提醒暖色。新增单资源保存与当前项目内嵌 WebGL 检查，保留既有动画/持久化检查。当前版本尚需新 CI 和用户真实操作验收，不以设计 token 或截图替代可用性。

## SKY Route 交互借鉴（2026-12-06）

实际读取 SKY-Route main e5727e6 的 index.html、modern.css、studio.css、modern-ui.js、route-ui.js 及 history/006–008。重点采用真实交错网格、紧凑侧栏图标、固定操作、卡片摘要与弹窗编辑，而非换色。N2S 保留五色蓝品牌；新增影片概览、7:5/5:7 交错卡片、资源分类卡片、角色/场景/镜头按需弹窗编辑、原生 Escape/取消、折叠资源检查、预演和粗剪统一卡片外观。现有项目数据及三维引擎不改。4c06bed 的 CI 与 Pages 已成功；新改版需实际截图、弹窗和窄屏回归，未以静态检查认定视觉通过。

## 折叠与专注工作区

0dbf0de 对应 run 47612829576 已通过 Node 48/48、浏览器17项，零运行错误；Pages 部署成功。进一步按 SKY Route 的共享边缘、主次卡片、固定操作原则：可收展图标侧栏、资源分类原生折叠、三维镜头/属性独立收展、专注模式及动作轨折叠（保留播放和拖动时间轴）。布局偏好本地保存，独立于项目数据；独立/嵌入预演使用分别的偏好。新增重载、切页、可见控制和不改变播放帧的浏览器断言。新增截图 focus.png/dashboard-collapsed.png；新版实际结果待 CI。

## 编辑工作区重构（成熟剪辑器调研后）

以 2e89e4a 的已通过 CI 为基线。概览/剧本/预演/剪辑作为同一项目的工作区切换；保留同源 iframe 实例避免无谓重载，隐藏时暂停播放，项目源数据变化才重建。三维编辑器连续停靠布局、可拖拽和键盘调整分隔线、边缘恢复、镜头/人物标签组、按选择显示属性、画布点选人物、时间轴缩放、恢复布局。粗剪改成素材库/画面/当前片段属性/时间线，导出放到菜单中。概览与资源保持 Route 卡片语言。暂不宣称支持自由停靠、三维 gizmo 变换或完整 NLE；保留旧数据结构和 WebGL 引擎。新增跨工作区保持状态及面板交互测试，真实结果以 CI 为准。

## Compact UX candidate

Reviewed actual 2799f65 screenshots: redundant top navigation, persistent icon rail, excessive chrome and compact editor readability issues. Candidate removes duplicate header, uses ChatGPT-like full sidebar disappearance and mobile overlay, only four primary task modes, contextual secondary tools, one first-run prompt, compact typography. Candidate branch ux-compact-review only; do not deploy until CI and screenshot review. Existing data and engine retained.

### Compact review round 2
94e7d59 failed mobile sidebar visibility check (media-query update race), not published. Actual screenshot review found two duplicate sidebar controls and excessive vertical chrome in resource page. Hide open control while desktop sidebar is open; move undo/redo to heading, reduce compact card padding, route new projects to overview. Regression now waits for drawer state and measures outer workspace rather than max-width content, keeps full hide assertion. New CI required.

### Compact review round 3
41662d7 passed run 47615701917: 48 Node tests, 21 browser checks, no errors. Reviewed actual screenshots from artifact 15973276364. Further candidate changes preserve 16:9 preview framing across dock layouts, remove duplicated actor name, add actionable cut empty state, apply trim/caption as one validated change, refresh preview after add/edit/reconnect. Expanded browser acceptance with FFmpeg-generated synthetic video, real SRT download, reconnect and playback; no real filming claimed. Candidate remains unpublished until new tests and screenshot review.

### Compact review round 4
c081d33 run 47616395343: 48 core tests and 20 browser checks through dock and framing checks passed. New local video test blocked by missing system FFmpeg (ENOENT), not a completed video test. Explicitly install FFmpeg in CI; add blank-project browser flow to actual one-character previs, actionable first-shot entry, simplified script buttons and long-title narrow-width checks. Candidate branch remains unpublished pending validation.

### Compact review round 5
6a257f0 passed run 47616832385: 48/48 Node and 23 browser checks, no runtime errors. Actual screenshot new-project-previs.png exposed long scene title expanding the viewport over the property dock, despite whole-document overflow passing. Clamp names in thumbnails and inspector, constrain toolbar grid min-content, position canvas within isolated viewport, add explicit center/viewport/canvas/inspector rectangle assertions. Review new screenshots before promotion.

### Single navigation shell
User reported navigation remained visually fragmented after 52acc10. Source inspection confirmed index/previs/cut still had separate legacy headers; the previous test explicitly permitted this inconsistency. Canonical public shell is now studio.html, with index and legacy editor URLs redirecting to the corresponding workspace; internal editor documents no longer contain product navigation. The demo and independent cut are accessible inside the same shell without creating or overwriting a project. New regression verifies all public routes converge and the same header/sidebar DOM and geometry survive mode switches. Existing preview and cut engines preserved. Candidate only until real CI/visual review.

### ChatGPT-inspired shell revision
Public ChatGPT interface references and Help Center sidebar/search documentation reviewed. Implemented independently with N2S identity: white canvas, quiet gray sidebar, centered composer, plus menu, arrow submit, local project/tool search (Ctrl/Cmd+K), neutral embedded editor chrome. No fake chat, login or AI function. Approximate visual reference, not pixel-exact access to user's live UI. Candidate only pending browser and visual QA.

### Reference fidelity pass
25f09a4 passed 48 core and 23 browser checks (run 47619164309); inspected actual homepage/dashboard/boards screenshots. Removed unavailable navigation from the empty homepage, changed duplicate workspace dropdown into contextual project tools, refined typography and compact neutral sidebar, added multiline composer with Enter/Shift+Enter, outside-click and Escape close. Updated screenshot timing to wait for real WebGL readiness. Public reference: OpenAI Help Center search and public screenshots; no direct pixel inspection of private live ChatGPT DOM. Candidate pending new CI.

## 2026-12-06 自动化与三维预演接线

- 问卷生成剧本后输出逐角色动作 ID，复用现有 GLB 骨架和动画库；概览加载同一三维渲染器并截取实际分镜缩略图。当前骨骼预演上限为六个角色。
- 新增生成到三维编译的测试和浏览器闭环验收脚本。此次测试尚未执行，等待 CI；未声称新版本 WebGL 实测通过。
