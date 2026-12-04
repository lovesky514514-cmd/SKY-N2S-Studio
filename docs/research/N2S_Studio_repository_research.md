# N2S Studio 技术参考库（243 个去重仓库）
2026-12-04｜G0 / NS-00 技术调研索引

本清单来自本轮 GitHub 仓库检索与公开网页检索，已按 owner/repo 不区分大小写去重。它是源码研究队列，不表示已逐一运行、阅读全部源码或获得使用许可。A 为优先研究，B 为替代技术与组件，C 为扩展/候选。带“候选”的研究点需打开 README 验证，不代表已确认功能。许可证在引入前逐仓核验；无明确授权的仓库仅参考思想，不复制代码。

## 分类统计

| 分类 | 数量 |
|---|---:|
| 01 影视前期制作与制片 | 18 |
| 02 剧本格式与编辑 | 20 |
| 03 故事规划与 AI 影视 | 18 |
| 04 分镜与画布 | 19 |
| 05 约束优化与排程 | 24 |
| 06 文本编辑与结构化表单 | 20 |
| 07 浏览器剪辑器 | 20 |
| 08 桌面视频与无损剪辑 | 13 |
| 09 WebCodecs 与 FFmpeg | 20 |
| 10 字幕与音频 | 18 |
| 11 本地存储和离线 | 15 |
| 12 时间线与日历 | 11 |
| 13 AI 数据契约与评测 | 12 |
| 14 PDF 与文档导出 | 15 |

## 源码研究顺序
先对标 OpenShotDesigner / OpenGate / Method Scheduling / Storyboarder / Fountain.js；再实现独立的资源数据契约、排期与连续性检查；最后引入轻量画布、持久化和导出。视频剪辑单独做兼容实验。禁止把整个参考仓库直接搬入新项目。

## 01 影视前期制作与制片

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 1 | A | [koosoli/OpenShotDesigner](https://github.com/koosoli/OpenShotDesigner) | 分镜、机位图、场记和通告单的统一数据关系 |
| 2 | A | [opengateapp/opengate](https://github.com/opengateapp/opengate) | 剧本版本与稳定场景 ID、stripboard |
| 3 | A | [method-production-suite/method-scheduling](https://github.com/method-production-suite/method-scheduling) | 本地排期、开放文件格式、CLI |
| 4 | B | [nachobust/FilmOrganizer](https://github.com/nachobust/FilmOrganizer) | 剧本拆解到拍摄日历 |
| 5 | B | [ChrisTempel/CineSched](https://github.com/ChrisTempel/CineSched) | 演员可用时间冲突、矢量 PDF |
| 6 | B | [kazim-45/openframe](https://github.com/kazim-45/openframe) | 分镜与角色场地管理、移动端 |
| 7 | B | [Ch00k/filmklapper](https://github.com/Ch00k/filmklapper) | 场记工作流 |
| 8 | B | [ggvfx/film-breakdown-assistant](https://github.com/ggvfx/film-breakdown-assistant) | 剧本拆解辅助 |
| 9 | C | [JohnBarton27/Tangible-Scheduler](https://github.com/JohnBarton27/Tangible-Scheduler) | 制片排期交互候选 |
| 10 | C | [shuwei1207/python-film-scheduling](https://github.com/shuwei1207/python-film-scheduling) | 影视排期算法候选 |
| 11 | C | [naerbnic/film-sched](https://github.com/naerbnic/film-sched) | 影视调度模型候选 |
| 12 | C | [jhartman00/greenlight](https://github.com/jhartman00/greenlight) | 制片项目管理候选 |
| 13 | C | [isthisgigworthit/shotschedule](https://github.com/isthisgigworthit/shotschedule) | 镜头排期候选 |
| 14 | C | [Govind-vaghasiya/CALLSHEETPRO](https://github.com/Govind-vaghasiya/CALLSHEETPRO) | 通告单结构候选 |
| 15 | C | [wassermanproductions/scriptbreak](https://github.com/wassermanproductions/scriptbreak) | 剧本拆解候选 |
| 16 | C | [slipknot0130/Film-Production-Toolkit](https://github.com/slipknot0130/Film-Production-Toolkit) | 制片工具模块候选 |
| 17 | C | [Unity-Technologies/film-tv-toolbox](https://github.com/Unity-Technologies/film-tv-toolbox) | 影视预演工具架构 |
| 18 | C | [vfxpaco85/vfxdailies](https://github.com/vfxpaco85/vfxdailies) | 样片管理候选 |

## 02 剧本格式与编辑

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 19 | A | [nyousefi/Fountain](https://github.com/nyousefi/Fountain) | Fountain 语法与解析 |
| 20 | A | [ifrost/afterwriting-labs](https://github.com/ifrost/afterwriting-labs) | 剧本编辑、预览与统计 |
| 21 | A | [mattdaly/Fountain.js](https://github.com/mattdaly/Fountain.js) | JavaScript Fountain parser |
| 22 | B | [anilgulecha/trelby](https://github.com/anilgulecha/trelby) | 剧本编辑器与格式输出 |
| 23 | B | [piersdeseilligny/betterfountain](https://github.com/piersdeseilligny/betterfountain) | 编辑器高亮、场景导航 |
| 24 | B | [rnkn/fountain-mode](https://github.com/rnkn/fountain-mode) | Fountain 编辑命令与语法 |
| 25 | B | [teriflix/scrite](https://github.com/teriflix/scrite) | 剧本数据与结构管理 |
| 26 | B | [brsloan/warewoolf](https://github.com/brsloan/warewoolf) | 写作编辑器交互 |
| 27 | C | [sceneform/sceneform](https://github.com/sceneform/sceneform) | 剧本版本、场景恢复与导入导出 |
| 28 | C | [jonnygreenwald/fountain-js](https://github.com/jonnygreenwald/fountain-js) | Fountain 解析替代方案 |
| 29 | C | [setpixel/storyboard-fountain](https://github.com/setpixel/storyboard-fountain) | 剧本到分镜关联 |
| 30 | C | [bgrundmann/obsidian-fountain](https://github.com/bgrundmann/obsidian-fountain) | 剧本预览插件候选 |
| 31 | C | [chuangcaleb/obsidian-fountain-editor](https://github.com/chuangcaleb/obsidian-fountain-editor) | 编辑体验候选 |
| 32 | C | [pandoc/pandoc-fountain](https://github.com/pandoc/pandoc-fountain) | 格式转换候选 |
| 33 | C | [wildwinter/screenplay-tools](https://github.com/wildwinter/screenplay-tools) | 剧本工具集候选 |
| 34 | C | [ludovicchabant/Jouvence](https://github.com/ludovicchabant/Jouvence) | 剧本语法工具候选 |
| 35 | C | [survos/screenplay-parser](https://github.com/survos/screenplay-parser) | 剧本解析候选 |
| 36 | C | [rsdoiel/scripttool](https://github.com/rsdoiel/scripttool) | 命令行剧本工具候选 |
| 37 | C | [ProLoser/screenwriter](https://github.com/ProLoser/screenwriter) | 剧本编辑架构候选 |
| 38 | C | [Proteus-Technologies-Private-Limited/OpenDraft](https://github.com/Proteus-Technologies-Private-Limited/OpenDraft) | 写作项目组织候选 |

## 03 故事规划与 AI 影视

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 39 | A | [google-deepmind/dramatron](https://github.com/google-deepmind/dramatron) | 分层剧本生成研究 |
| 40 | A | [PAIR-code/wordcraft](https://github.com/PAIR-code/wordcraft) | 人机协同写作交互 |
| 41 | A | [LYGSYJ/Novel2Script_AI](https://github.com/LYGSYJ/Novel2Script_AI) | 同类结构化剧本、实体记忆（非用户旧仓库） |
| 42 | B | [waooAI/waoowaoo](https://github.com/waooAI/waoowaoo) | AI 影视生产流程候选 |
| 43 | B | [MemeCalculate/moyin-creator](https://github.com/MemeCalculate/moyin-creator) | 中文影视创作流程候选 |
| 44 | B | [62656456/ai-film-skills](https://github.com/62656456/ai-film-skills) | 影视任务技能分解候选 |
| 45 | B | [machina-exm/film-studio-skills](https://github.com/machina-exm/film-studio-skills) | 影视技能编排候选 |
| 46 | B | [bybren-llc/story-systems-template](https://github.com/bybren-llc/story-systems-template) | 故事状态组织候选 |
| 47 | C | [zenstory-ai/drama-skills](https://github.com/zenstory-ai/drama-skills) | 剧作技能候选 |
| 48 | C | [zenstory-ai/zenstory](https://github.com/zenstory-ai/zenstory) | 故事写作候选 |
| 49 | C | [Shanyin-ai/shanyin-screenwriting-master](https://github.com/Shanyin-ai/shanyin-screenwriting-master) | 剧本提示与工作流候选 |
| 50 | C | [Narcooo/inkos](https://github.com/Narcooo/inkos) | 故事生成候选 |
| 51 | C | [dramaclaw/dramaclaw](https://github.com/dramaclaw/dramaclaw) | 影视创作流程候选 |
| 52 | C | [ArcReel/ArcReel](https://github.com/ArcReel/ArcReel) | 影视工作流候选 |
| 53 | C | [xuanyustudio/LocalMiniDrama](https://github.com/xuanyustudio/LocalMiniDrama) | 本地短剧流程候选 |
| 54 | C | [OpenMovieLabs/OpenMovie](https://github.com/OpenMovieLabs/OpenMovie) | 电影生成架构候选 |
| 55 | C | [Nagacash/character-continuity-skill](https://github.com/Nagacash/character-continuity-skill) | 角色连续性规则候选 |
| 56 | C | [Nurburgring-Zhang/ComfyUI-DirectorMaster](https://github.com/Nurburgring-Zhang/ComfyUI-DirectorMaster) | 分镜生成编排候选 |

## 04 分镜与画布

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 57 | A | [wonderunit/storyboarder](https://github.com/wonderunit/storyboarder) | 分镜画板与镜头导出 |
| 58 | A | [StephanHeijl/storyboard-tools](https://github.com/StephanHeijl/storyboard-tools) | 分镜辅助工具候选 |
| 59 | A | [kvaldezf03/Storyboardee](https://github.com/kvaldezf03/Storyboardee) | 分镜交互候选 |
| 60 | B | [excalidraw/excalidraw](https://github.com/excalidraw/excalidraw) | 矢量形状、撤销、序列化 |
| 61 | B | [tldraw/tldraw](https://github.com/tldraw/tldraw) | 对象模型、选择与变换 |
| 62 | B | [konvajs/konva](https://github.com/konvajs/konva) | 2D 场景树、事件和拖动 |
| 63 | B | [konvajs/react-konva](https://github.com/konvajs/react-konva) | React 画布组件 |
| 64 | B | [pixijs/pixijs](https://github.com/pixijs/pixijs) | 高性能渲染候选 |
| 65 | C | [piskelapp/piskel](https://github.com/piskelapp/piskel) | 帧编辑与缩略图 |
| 66 | C | [szimek/signature_pad](https://github.com/szimek/signature_pad) | 手绘轨迹记录 |
| 67 | C | [nocode-js/mini-canvas-editor](https://github.com/nocode-js/mini-canvas-editor) | 轻量画布编辑器候选 |
| 68 | C | [egalluzzo/html5-floorplan-editor](https://github.com/egalluzzo/html5-floorplan-editor) | 平面站位图候选 |
| 69 | C | [meursyphus/flitter](https://github.com/meursyphus/flitter) | 画布布局候选 |
| 70 | C | [projectstorm/react-diagrams](https://github.com/projectstorm/react-diagrams) | 节点和连接关系 |
| 71 | C | [bubkoo/html-to-image](https://github.com/bubkoo/html-to-image) | 构图卡转图片 |
| 72 | C | [ecomfe/zrender](https://github.com/ecomfe/zrender) | 2D 图形渲染层 |
| 73 | C | [williamngan/pts](https://github.com/williamngan/pts) | 几何和交互绘图 |
| 74 | C | [Hufe921/canvas-editor](https://github.com/Hufe921/canvas-editor) | 画布式文档编辑 |
| 75 | C | [DavidHDev/canvas-ui](https://github.com/DavidHDev/canvas-ui) | 画布控件候选 |

## 05 约束优化与排程

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 76 | A | [TimefoldAI/timefold-solver](https://github.com/TimefoldAI/timefold-solver) | 约束评分与求解 |
| 77 | A | [TimefoldAI/timefold-quickstarts](https://github.com/TimefoldAI/timefold-quickstarts) | 资源调度样例 |
| 78 | A | [chocoteam/choco-solver](https://github.com/chocoteam/choco-solver) | 约束规划实现 |
| 79 | B | [scipopt/scip](https://github.com/scipopt/scip) | 整数规划与约束求解 |
| 80 | B | [Gecode/gecode](https://github.com/Gecode/gecode) | 约束传播与搜索 |
| 81 | B | [MiniZinc/minizinc-python](https://github.com/MiniZinc/minizinc-python) | 模型与求解器交互 |
| 82 | B | [PyJobShop/PyJobShop](https://github.com/PyJobShop/PyJobShop) | 任务、资源、作业排程 |
| 83 | B | [Pabloo22/job_shop_lib](https://github.com/Pabloo22/job_shop_lib) | 作业调度模型 |
| 84 | C | [Wikunia/ConstraintSolver.jl](https://github.com/Wikunia/ConstraintSolver.jl) | 约束求解候选 |
| 85 | C | [ConSol-Lab/Pumpkin](https://github.com/ConSol-Lab/Pumpkin) | 约束求解候选 |
| 86 | C | [JWally/jsLPSolver](https://github.com/JWally/jsLPSolver) | JS 线性整数规划 |
| 87 | C | [ERGO-Code/highs-js](https://github.com/ERGO-Code/highs-js) | 浏览器求解器候选 |
| 88 | C | [hgourvest/glpk.js](https://github.com/hgourvest/glpk.js) | JS/WASM 线性整数规划 |
| 89 | C | [IanManske/YALPS](https://github.com/IanManske/YALPS) | 轻量 JS LP 求解 |
| 90 | C | [IainNZ/SimplexJS](https://github.com/IainNZ/SimplexJS) | 单纯形算法候选 |
| 91 | C | [DominikPeters/lp-model](https://github.com/DominikPeters/lp-model) | 线性规划模型候选 |
| 92 | C | [markvincevarga/shift-optimizer](https://github.com/markvincevarga/shift-optimizer) | 班次资源排程候选 |
| 93 | C | [boschresearch/STAAMS-Solver](https://github.com/boschresearch/STAAMS-Solver) | 多资源任务调度候选 |
| 94 | C | [schedule/volunteer-scheduler](https://github.com/schedule/volunteer-scheduler) | 人员可用性调度候选 |
| 95 | C | [ErayCakici/Machine-Scheduling-DOCPLEX-Examples_CP](https://github.com/ErayCakici/Machine-Scheduling-DOCPLEX-Examples_CP) | 机器排程约束实例 |
| 96 | C | [ai-for-decision-making-tue/Job_Shop_Scheduling_Benchmark_Environments_and_Instances](https://github.com/ai-for-decision-making-tue/Job_Shop_Scheduling_Benchmark_Environments_and_Instances) | 公开调度基准结构 |
| 97 | C | [tamy0612/JSPLIB](https://github.com/tamy0612/JSPLIB) | 调度样例及数据 |
| 98 | C | [prosysscience/JSSEnv](https://github.com/prosysscience/JSSEnv) | 任务排程环境候选 |
| 99 | C | [wsgisler/job-shop-scheduling](https://github.com/wsgisler/job-shop-scheduling) | 排程实现候选 |

## 06 文本编辑与结构化表单

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 100 | A | [slab/quill](https://github.com/slab/quill) | 富文本 Delta 与撤销 |
| 101 | A | [Milkdown/milkdown](https://github.com/Milkdown/milkdown) | Markdown 编辑器 |
| 102 | A | [TypeCellOS/BlockNote](https://github.com/TypeCellOS/BlockNote) | 结构化块编辑 |
| 103 | B | [toeverything/blocksuite](https://github.com/toeverything/blocksuite) | 文档块与协作模型 |
| 104 | B | [mdx-editor/editor](https://github.com/mdx-editor/editor) | Markdown 编辑交互 |
| 105 | B | [remirror/remirror](https://github.com/remirror/remirror) | 扩展式编辑器 |
| 106 | B | [yoopta-editor/Yoopta-Editor](https://github.com/yoopta-editor/Yoopta-Editor) | 块级编辑候选 |
| 107 | B | [textbus/textbus](https://github.com/textbus/textbus) | 组件化编辑候选 |
| 108 | C | [aieditor-team/AiEditor](https://github.com/aieditor-team/AiEditor) | AI 编辑交互候选 |
| 109 | C | [tinymce/tinymce](https://github.com/tinymce/tinymce) | 成熟文档编辑器 |
| 110 | C | [rjsf-team/react-jsonschema-form](https://github.com/rjsf-team/react-jsonschema-form) | 按 schema 生成资源表单 |
| 111 | C | [ajv-validator/ajv](https://github.com/ajv-validator/ajv) | JSON Schema 校验 |
| 112 | C | [arktypeio/arktype](https://github.com/arktypeio/arktype) | 运行时类型检查 |
| 113 | C | [samchon/typia](https://github.com/samchon/typia) | TS 数据验证候选 |
| 114 | C | [glideapps/quicktype](https://github.com/glideapps/quicktype) | 结构化类型生成 |
| 115 | C | [alibaba/formily](https://github.com/alibaba/formily) | 动态表单 |
| 116 | C | [alibaba/x-render](https://github.com/alibaba/x-render) | 表单和数据 UI |
| 117 | C | [APIDevTools/json-schema-ref-parser](https://github.com/APIDevTools/json-schema-ref-parser) | schema 引用解析 |
| 118 | C | [bcherny/json-schema-to-typescript](https://github.com/bcherny/json-schema-to-typescript) | schema 到 TS 类型 |
| 119 | C | [vega/ts-json-schema-generator](https://github.com/vega/ts-json-schema-generator) | TS 类型到 schema |

## 07 浏览器剪辑器

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 120 | A | [Augani/openreel-video](https://github.com/Augani/openreel-video) | 浏览器剪辑架构 |
| 121 | A | [walterlow/freecut](https://github.com/walterlow/freecut) | Web 剪辑工作流 |
| 122 | A | [openvideodev/video-editor](https://github.com/openvideodev/video-editor) | 浏览器视频编辑候选 |
| 123 | B | [openvideodev/react-video-editor](https://github.com/openvideodev/react-video-editor) | React 视频编辑候选 |
| 124 | B | [imgly/video-editor-wasm-react](https://github.com/imgly/video-editor-wasm-react) | WASM 编辑器示例 |
| 125 | B | [AmitDigga/fabric-video-editor](https://github.com/AmitDigga/fabric-video-editor) | 画布与时间线联动候选 |
| 126 | B | [shadowmoose/Web-Video-Editor](https://github.com/shadowmoose/Web-Video-Editor) | 浏览器剪辑候选 |
| 127 | B | [MakeMyClip/editor](https://github.com/MakeMyClip/editor) | 时间线候选 |
| 128 | C | [reframe-oss/reframe](https://github.com/reframe-oss/reframe) | 剪辑交互候选 |
| 129 | C | [wleeaf/Aether-Edits](https://github.com/wleeaf/Aether-Edits) | 客户端轨道及 Worker 导出 |
| 130 | C | [AdedigbaOluwad1/framewright](https://github.com/AdedigbaOluwad1/framewright) | JSON 时间线与本地编码 |
| 131 | C | [swimmingbrain/braincut](https://github.com/swimmingbrain/braincut) | 本地媒体、浏览器兼容边界 |
| 132 | C | [x777/frontstage](https://github.com/x777/frontstage) | WebGPU 合成和 WebCodecs |
| 133 | C | [ericjay5621/webav-video-editor](https://github.com/ericjay5621/webav-video-editor) | WebAV、本地预览和导出 |
| 134 | C | [S07K/cutaway](https://github.com/S07K/cutaway) | 编辑预览与导出状态统一 |
| 135 | C | [MartinDelophy/ai-video-editor](https://github.com/MartinDelophy/ai-video-editor) | 可编辑时间线、操作审阅 |
| 136 | C | [rymalia/weftcut](https://github.com/rymalia/weftcut) | GPU 渲染、编码与测试 |
| 137 | C | [pansyjs/video-editing-timeline](https://github.com/pansyjs/video-editing-timeline) | 视频时间线组件 |
| 138 | C | [JimLiu/baocut](https://github.com/JimLiu/baocut) | 中文剪辑体验候选 |
| 139 | C | [ncounterspecialist/twick](https://github.com/ncounterspecialist/twick) | 时间线编辑架构候选 |

## 08 桌面视频与无损剪辑

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 140 | A | [mifi/lossless-cut](https://github.com/mifi/lossless-cut) | 无损裁切、源媒体保留 |
| 141 | A | [mltframework/shotcut](https://github.com/mltframework/shotcut) | 多轨编辑与媒体引擎 |
| 142 | A | [olive-editor/olive](https://github.com/olive-editor/olive) | 非线性编辑、节点架构 |
| 143 | B | [mifi/editly](https://github.com/mifi/editly) | 声明式合成、FFmpeg |
| 144 | B | [tnfe/FFCreator](https://github.com/tnfe/FFCreator) | 视频合成框架 |
| 145 | B | [ozmartian/vidcutter](https://github.com/ozmartian/vidcutter) | 媒体裁切界面 |
| 146 | B | [storytold/filmcraft](https://github.com/storytold/filmcraft) | Rust 媒体引擎候选 |
| 147 | B | [SprocketVideo/Sprocket](https://github.com/SprocketVideo/Sprocket) | 非破坏编辑、代理和缓存 |
| 148 | C | [kuntokinte/opencut](https://github.com/kuntokinte/opencut) | 时间线交互、精确定位 |
| 149 | C | [jub0t/Concat](https://github.com/jub0t/Concat) | 视频拼接候选 |
| 150 | C | [openfilm/openfilm](https://github.com/openfilm/openfilm) | 视频制作候选 |
| 151 | C | [CristianOlivera1/openvid](https://github.com/CristianOlivera1/openvid) | 视频编辑候选 |
| 152 | C | [yangjie10930/EpMedia](https://github.com/yangjie10930/EpMedia) | 移动媒体处理候选 |

## 09 WebCodecs 与 FFmpeg

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 153 | A | [w3c/webcodecs](https://github.com/w3c/webcodecs) | 浏览器标准与兼容边界 |
| 154 | A | [WebAV-Tech/WebAV](https://github.com/WebAV-Tech/WebAV) | WebCodecs 媒体处理 |
| 155 | A | [diffusionstudio/core](https://github.com/diffusionstudio/core) | 视频合成 API |
| 156 | B | [x007xyz/flycut](https://github.com/x007xyz/flycut) | 浏览器剪辑候选 |
| 157 | B | [zhaohappy/libmedia](https://github.com/zhaohappy/libmedia) | 媒体处理组件 |
| 158 | B | [Vanilagy/mp4-muxer](https://github.com/Vanilagy/mp4-muxer) | MP4 封装（核对维护状态） |
| 159 | B | [Vanilagy/webm-muxer](https://github.com/Vanilagy/webm-muxer) | WebM 封装（核对维护状态） |
| 160 | B | [bilibili/web-demuxer](https://github.com/bilibili/web-demuxer) | 浏览器解封装 |
| 161 | C | [ennuicastr/libavjs-webcodecs-polyfill](https://github.com/ennuicastr/libavjs-webcodecs-polyfill) | 兼容层候选 |
| 162 | C | [dmnsgn/canvas-record](https://github.com/dmnsgn/canvas-record) | Canvas 录制候选 |
| 163 | C | [ffmpegwasm/ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) | 本地视频转码 |
| 164 | C | [ffmpegwasm/ffmpeg.wasm-core](https://github.com/ffmpegwasm/ffmpeg.wasm-core) | 编码器构建与体积 |
| 165 | C | [ffmpegwasm/react-app](https://github.com/ffmpegwasm/react-app) | React 集成示例 |
| 166 | C | [ffmpegwasm/vue-app](https://github.com/ffmpegwasm/vue-app) | Vue 集成示例 |
| 167 | C | [tejaswigowda/ffmpeg-webCLI](https://github.com/tejaswigowda/ffmpeg-webCLI) | 浏览器 FFmpeg 命令交互 |
| 168 | C | [xiguaxigua/ffmpeg-online](https://github.com/xiguaxigua/ffmpeg-online) | 浏览器转码候选 |
| 169 | C | [alfg/ffprobe-wasm](https://github.com/alfg/ffprobe-wasm) | 媒体信息探测 |
| 170 | C | [addyosmani/video-compress](https://github.com/addyosmani/video-compress) | 视频压缩候选 |
| 171 | C | [ColinEberhardt/ffmpeg-wasm-streaming-video-player](https://github.com/ColinEberhardt/ffmpeg-wasm-streaming-video-player) | 流式播放实验候选 |
| 172 | C | [SebastiaanYN/FFmpeg-WASI](https://github.com/SebastiaanYN/FFmpeg-WASI) | WASI 转码候选 |

## 10 字幕与音频

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 173 | A | [SubtitleEdit/subtitleedit](https://github.com/SubtitleEdit/subtitleedit) | 字幕文件与编辑 |
| 174 | A | [TypesettingTools/Aegisub](https://github.com/TypesettingTools/Aegisub) | 字幕时间轴与格式 |
| 175 | A | [maxrd2/SubtitleComposer](https://github.com/maxrd2/SubtitleComposer) | 字幕编辑候选 |
| 176 | B | [otsaloma/gaupol](https://github.com/otsaloma/gaupol) | 字幕编辑候选 |
| 177 | B | [sachac/subed](https://github.com/sachac/subed) | 文本式字幕编辑 |
| 178 | B | [BYU-ARCLITE/subtitle-timeline-editor](https://github.com/BYU-ARCLITE/subtitle-timeline-editor) | 字幕时间线 |
| 179 | B | [pepri/subtitles-editor](https://github.com/pepri/subtitles-editor) | 字幕编辑候选 |
| 180 | B | [subtitleeditor/subtitleeditor](https://github.com/subtitleeditor/subtitleeditor) | 字幕编辑候选 |
| 181 | C | [1c7/Subtitle-Timeline-Editor](https://github.com/1c7/Subtitle-Timeline-Editor) | 字幕区间编辑 |
| 182 | C | [bubblesub/bubblesub](https://github.com/bubblesub/bubblesub) | 字幕编辑候选 |
| 183 | C | [nupamore/Hsub-Editor](https://github.com/nupamore/Hsub-Editor) | 字幕编辑候选 |
| 184 | C | [WEIFENG2333/VideoCaptioner](https://github.com/WEIFENG2333/VideoCaptioner) | 字幕辅助处理 |
| 185 | C | [smacke/ffsubsync](https://github.com/smacke/ffsubsync) | 字幕同步 |
| 186 | C | [kaegi/alass](https://github.com/kaegi/alass) | 自动字幕对齐 |
| 187 | C | [buxuku/SmartSub](https://github.com/buxuku/SmartSub) | 字幕生成候选 |
| 188 | C | [1c7/Translate-Subtitle-File](https://github.com/1c7/Translate-Subtitle-File) | 字幕翻译候选 |
| 189 | C | [zhw2590582/ArtPlayer](https://github.com/zhw2590582/ArtPlayer) | 播放器与字幕展示 |
| 190 | C | [zhw2590582/SubPlayer](https://github.com/zhw2590582/SubPlayer) | 字幕播放候选 |

## 11 本地存储和离线

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 191 | A | [w3c/IndexedDB](https://github.com/w3c/IndexedDB) | 浏览器数据库规范 |
| 192 | A | [dexie/Dexie.js](https://github.com/dexie/Dexie.js) | IndexedDB 事务与迁移 |
| 193 | A | [jakearchibald/idb](https://github.com/jakearchibald/idb) | 轻量 Promise 封装 |
| 194 | B | [indexeddbshim/IndexedDBShim](https://github.com/indexeddbshim/IndexedDBShim) | 兼容实现候选 |
| 195 | B | [localForage/localForage](https://github.com/localForage/localForage) | 本地存储抽象 |
| 196 | B | [yjs/y-indexeddb](https://github.com/yjs/y-indexeddb) | 协作状态持久化（P2） |
| 197 | B | [jlongster/absurd-sql](https://github.com/jlongster/absurd-sql) | 浏览器 SQLite 存储实验 |
| 198 | B | [ujjwalguptaofficial/JsStore](https://github.com/ujjwalguptaofficial/JsStore) | IndexedDB 查询封装 |
| 199 | C | [pubkey/rxdb](https://github.com/pubkey/rxdb) | 本地数据库及同步候选 |
| 200 | C | [siyuan-note/siyuan](https://github.com/siyuan-note/siyuan) | 本地文档管理架构 |
| 201 | C | [logseq/logseq](https://github.com/logseq/logseq) | 本地文件与文档关联 |
| 202 | C | [TriliumNext/Trilium](https://github.com/TriliumNext/Trilium) | 文档管理与备份 |
| 203 | C | [anyproto/anytype-ts](https://github.com/anyproto/anytype-ts) | 本地优先数据模型候选 |
| 204 | C | [super-productivity/super-productivity](https://github.com/super-productivity/super-productivity) | 任务与本地工作流 |
| 205 | C | [pascalorg/editor](https://github.com/pascalorg/editor) | 本地编辑候选 |

## 12 时间线与日历

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 206 | A | [neuronetio/gantt-schedule-timeline-calendar](https://github.com/neuronetio/gantt-schedule-timeline-calendar) | 甘特与资源时间轴 |
| 207 | A | [prabhuignoto/react-chrono](https://github.com/prabhuignoto/react-chrono) | 时间线展示 |
| 208 | A | [daybrush/scenejs](https://github.com/daybrush/scenejs) | 时间轴动画 |
| 209 | B | [daybrush/scena](https://github.com/daybrush/scena) | 编辑交互候选 |
| 210 | B | [samuelarbibe/dnd-timeline](https://github.com/samuelarbibe/dnd-timeline) | 时间线拖动 |
| 211 | B | [daybrush/scenejs-timeline](https://github.com/daybrush/scenejs-timeline) | 时间轴组件 |
| 212 | B | [clayrisser/react-gantt](https://github.com/clayrisser/react-gantt) | 甘特交互候选 |
| 213 | B | [laurens94/vue-timeline-chart](https://github.com/laurens94/vue-timeline-chart) | 时间线候选 |
| 214 | C | [AhmadHassan-BTed/Jantt](https://github.com/AhmadHassan-BTed/Jantt) | 甘特候选 |
| 215 | C | [pyatyispyatil/flame-chart-js](https://github.com/pyatyispyatil/flame-chart-js) | 密集时间区间展示 |
| 216 | C | [chatman-media/timeline-studio](https://github.com/chatman-media/timeline-studio) | 剪辑时间线候选 |

## 13 AI 数据契约与评测

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 217 | A | [567-labs/instructor](https://github.com/567-labs/instructor) | 结构化输出和校验重试 |
| 218 | A | [tanchongmin/strictjson](https://github.com/tanchongmin/strictjson) | JSON 约束候选 |
| 219 | A | [stephenleo/llm-structured-output-benchmarks](https://github.com/stephenleo/llm-structured-output-benchmarks) | 结构化输出评估 |
| 220 | B | [promptslab/Promptify](https://github.com/promptslab/Promptify) | 结构化提取候选 |
| 221 | B | [thmsmlr/instructor_ex](https://github.com/thmsmlr/instructor_ex) | 跨语言结构化输出 |
| 222 | B | [jxnl/instructor-go](https://github.com/jxnl/instructor-go) | Go 契约接口候选 |
| 223 | B | [cognesy/instructor-php](https://github.com/cognesy/instructor-php) | PHP 结构化输出候选 |
| 224 | B | [martosaur/instructor_lite](https://github.com/martosaur/instructor_lite) | 轻量输出校验候选 |
| 225 | C | [withcatai/node-llama-cpp](https://github.com/withcatai/node-llama-cpp) | 本地模型 JSON 语法候选 |
| 226 | C | [567-labs/instructor-rs](https://github.com/567-labs/instructor-rs) | Rust 契约候选 |
| 227 | C | [SeraphimSerapis/tool-eval-bench](https://github.com/SeraphimSerapis/tool-eval-bench) | 工具调用评测候选 |
| 228 | C | [otriscon/llm-structured-output](https://github.com/otriscon/llm-structured-output) | 结构化输出实验候选 |

## 14 PDF 与文档导出

| # | 优先级 | 仓库 | 建议研究点 |
|---:|---|---|---|
| 229 | A | [parallax/jsPDF](https://github.com/parallax/jsPDF) | 客户端 PDF 输出 |
| 230 | A | [foliojs/pdfkit](https://github.com/foliojs/pdfkit) | 程序化 PDF |
| 231 | A | [yWorks/jsPDF](https://github.com/yWorks/jsPDF) | PDF 实现历史参考 |
| 232 | B | [pdfme/pdfme](https://github.com/pdfme/pdfme) | 模板驱动 PDF |
| 233 | B | [eKoopmans/html2pdf.js](https://github.com/eKoopmans/html2pdf.js) | 网页转 PDF |
| 234 | B | [esbenp/pdf-bot](https://github.com/esbenp/pdf-bot) | PDF 渲染服务候选 |
| 235 | B | [alanshaw/markdown-pdf](https://github.com/alanshaw/markdown-pdf) | Markdown PDF 导出候选 |
| 236 | B | [saadq/resumake.io](https://github.com/saadq/resumake.io) | 表单到 PDF 的交互 |
| 237 | C | [jobsta/reportbro-lib](https://github.com/jobsta/reportbro-lib) | 报表模板候选 |
| 238 | C | [LibrePDF/OpenPDF](https://github.com/LibrePDF/OpenPDF) | PDF 文档模型 |
| 239 | C | [borb-pdf/borb](https://github.com/borb-pdf/borb) | Python PDF 生成候选 |
| 240 | C | [pikepdf/pikepdf](https://github.com/pikepdf/pikepdf) | PDF 操作 |
| 241 | C | [UglyToad/PdfPig](https://github.com/UglyToad/PdfPig) | PDF 解析与验证 |
| 242 | C | [FastReports/FastReport](https://github.com/FastReports/FastReport) | 报表排版候选 |
| 243 | C | [shadcn-labs/pdfcn](https://github.com/shadcn-labs/pdfcn) | PDF 组件候选 |

## 后续审计字段
逐项记录：固定 commit SHA、README 功能依据、源码真实路径、许可证、可复用方式（依赖 / 独立实现 / 仅学习）、最小实验、测试命令及实测结果。
旧项目（不计入上述外部参考库）：https://github.com/lovesky514514-cmd/novel2script-ai 。