<div align="center">

  <img src="studio/xingxu-icon.webp" alt="星叙工坊图标" width="120" height="120">

  <h1>星叙工坊・SKY-N2S Studio｜微电影创作与三维预演工作室</h1>

  <p><strong>简单制作微电影。</strong></p>

  <p>从一个故事想法出发，把剧本、分镜、三维预演、拍摄计划与视频剪辑串联成一条完整的创作路线。</p>

  <p>
    <a href="https://lovesky514514-cmd.github.io/SKY-N2S-Studio/">在线体验</a> ·
    <a href="https://lovesky514514-cmd.github.io/SKY-N2S-Studio/3d-preview.html">三维预演</a> ·
    <a href="docs/previs-rig-research.md">技术预研</a> ·
    <a href="https://github.com/lovesky514514-cmd/SKY-N2S-Studio/actions">自动验收</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/core-v0.1.0-3D5BD9" alt="Core version">
    <img src="https://img.shields.io/badge/platform-Web-398B73" alt="Platform">
    <img src="https://img.shields.io/badge/rendering-WebGL2-547C9A" alt="Rendering">
    <img src="https://github.com/lovesky514514-cmd/SKY-N2S-Studio/actions/workflows/pages.yml/badge.svg" alt="Pages acceptance">
  </p>

</div>

## 项目简介

微电影的创作不仅需要故事，还需要考虑演员、场地、设备、预算和拍摄时间。星叙工坊面向校园微电影及小型影像创作，将实际拍摄条件转化为可编辑的剧本和拍摄方案，并利用真实三维模型提前预演镜头、人物动作与场景构图。

网站无需配置大模型 API Key、安装三维建模软件或搭建视频处理服务器。创作、预演与视频处理主要在浏览器内完成。

## 功能

| 模块 | 能力 |
| --- | --- |
| 项目管理 | 引导创作、空白项目、JSON 项目导入、重命名、删除与本地保存 |
| 剧本 | 三步创作问卷、条件概率生成、场景与对白编排、镜头编辑 |
| 分镜 | 真实三维镜头渲染、网格与镜头表、拖动排序、代表帧选择 |
| 三维预演 | GLB 骨骼模型、15 种动作、四类校园场景、动作时间轴、焦距调整与分镜截帧 |
| 拍摄管理 | 资源权限与成本校验、时间窗排期、拍摄预算、镜头完成记录、素材清单 |
| 剪辑 | 本地视频导入、片段入点与出点、时间轴、字幕、剪辑清单及 MP4 导出 |

## 使用方式

1. 打开[星叙工坊](https://lovesky514514-cmd.github.io/SKY-N2S-Studio/)，体验示例项目，或新建影片。
2. 填写故事构想、演员、场地、设备、预算及拍摄时间，生成影片方案。
3. 编辑剧本与分镜，在三维预演中调整动作、焦距与代表帧。
4. 确认拍摄资源与日程，完成拍摄后导入视频，裁剪片段、添加字幕并导出成片。

项目记录保存在当前浏览器。原始视频由用户本机读取，不上传服务器；刷新页面后可能需要重新导入原始素材。清理站点数据可能导致本地项目记录丢失。

## 技术架构

```mermaid
flowchart TD
    A[故事构想与拍摄条件] --> B[条件概率剧本生成]
    B --> C[结构化项目文档]
    C --> D[动作识别与镜头编译]
    C --> E[资源约束校验与拍摄排期]
    D --> F[人物走位与动作约束]
    F --> G[骨骼动画与摄影机]
    G --> H[Three.js 三维渲染]
    H --> I[分镜画面与实时预演]
    I --> J[人工编辑与截帧]
    J --> D
    E --> K[实际拍摄与素材导入]
    K --> L[剪辑决策与字幕时间轴]
    L --> M[FFmpeg.wasm 浏览器编码]
    M --> N[MP4 成片]
```

- **剧本生成**：以原创故事节拍语料为基础，统计条件类别与语义节拍的转移频次，采用带固定种子的概率采样及叙事模板生成剧情。结合人物数量、场地与目标时长构建场景和镜头。该方法不是神经网络大语言模型，无需模型下载或远程推理。
- **叙事约束**：结构化场景记录剧情前后状态；独立核心提供基于字符二元组 Jaccard 相似度的重复内容检查、候选方案排序与资源修复建议。候选搜索有明确次数上限，不将搜索失败视为数学上的无解。
- **资源调度**：对演员、场地、设备、道具的使用权限、费用和可用时间窗进行校验。采用约束优先的启发式排程，考虑单一摄制组、资源占用与 15 分钟转场准备缓冲，区分可执行、部分待安排及条件无效的方案。
- **动作编译与空间约束**：通过显式动作配置及关键词规则将剧本转换为帧级轨道；对人物根节点执行连续线段间距计算和候选走位搜索，默认最小间距 1.55 米。对行走步态采用实际骨骼采样估计步幅，以位移驱动动画周期。
- **骨骼动画与摄影机**：Three.js r180、GLTFLoader、MeshoptDecoder、SkeletonUtils 与 AnimationMixer 加载 GLB 模型，建立独立角色骨架、动作混合、可采样时间轴及自动景别构图。采用有限迭代 CCD 逆向运动学修正手部接触，结合骨盆高度修正处理坐姿及书写桌面。
- **三维分镜**：统一复用实时预演的场景、角色、动作和摄影机，按镜头中间帧或用户指定帧生成 768 × 432 分镜图。串行复用 WebGL 渲染器，以采样状态作为缓存键，结合内存及 IndexedDB 缓存避免重复渲染。
- **视频处理**：结构化剪辑决策记录素材、入出点及字幕时间。单线程 FFmpeg.wasm 在独立 Web Worker 内探测、转码和拼接视频；统一输出 720p、24 FPS、H.264/AAC，支持可切换的 mov_text 字幕轨道。保留原生 FFmpeg 命令行作为备用。
- **Web 部署**：原生 HTML、CSS、JavaScript ES Modules，LocalStorage 项目存储、IndexedDB 分镜缓存、GitHub Pages 与 GitHub Actions 自动构建及验收。FFmpeg.wasm 依赖在构建时固定版本打包，首次导出时按需加载。

## 当前状态

技术核心版本：**v0.1.0**（package.json）；完整工作室采用 Web 静态部署。

2026 年 12 月 6 日，[核心及 Pages 验收](https://github.com/lovesky514514-cmd/SKY-N2S-Studio/actions/runs/47650657424)通过 **78 项自动化测试**，并完成真实 Chromium 浏览器内两段视频的 WASM 转码、拼接、音轨、中文字幕轨道及 MP4 下载验收。

三维预演使用预制场景与骨骼动作资源，目前支持 1–6 个出场角色、15 种动作，以及教室、走廊、宿舍和室外四类场景。动作识别不明确时需要人工确认；人物间距约束和局部 IK 不等同于完整物理仿真，也不保证所有动作均无穿模。

浏览器 MP4 导出暂定上限为 40 个片段、96 MiB 输入素材及 10 分钟成片。导出速度取决于用户设备；大规模素材可使用原生 FFmpeg。现阶段不提供 AI 自动生成成片、云端协作或专业非线性剪辑软件的完整功能。

## 仓库结构

```text
index.html          网站入口
studio/             创作工作室、交互与浏览器导出
src/                剧本生成、项目校验与资源排期
src/previs/         动作编译、走位、骨骼、摄影机与分镜渲染
src/cut/            剪辑决策与字幕
src/vendor/         Three.js、Fountain 等第三方依赖
assets/previs/      GLB 人体模型、骨架与动画资源
scripts/            资源校验、原生视频导出与浏览器验收
tests/              技术核心与回归测试
docs/               技术预研及依赖说明
3d-preview.html     独立三维验收页面
.github/workflows/  自动测试与 Pages 部署
```

## 开发与验收

核心测试使用 Node.js 22，无需安装外部 npm 依赖：

```sh
npm test
npm run check
python scripts/fetch_previs_assets.py
```

浏览器导出依赖的打包与真实视频验收见 [Pages 工作流](.github/workflows/pages.yml) 和 [FFmpeg.wasm 说明](docs/ffmpeg-wasm.md)。

本机安装 FFmpeg 与 FFprobe 后，也可通过剪辑清单生成 MP4：

```sh
python scripts/render_cut.py n2s-edit.json media output.mp4
```

## 致谢与来源

- 三维渲染基于 [Three.js](https://github.com/mrdoob/three.js)，见[许可证](src/vendor/three/LICENSE)。
- 人体模型及动画参考 [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-app) 与 Quaternius，所选资产的许可及来源见 [CC0 声明](assets/previs/LICENSE-CC0.md) 和 [资产清单](assets/previs-manifest.json)。
- Fountain 剧本解析依赖见[第三方许可证](src/vendor/Fountain-LICENSE.md)。
- 视频处理使用 [FFmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) 与 [FFmpeg](https://github.com/FFmpeg/FFmpeg)，详见[版本、来源与许可说明](docs/ffmpeg-wasm.md)。

第三方组件和资源分别遵循其原有许可证；本仓库尚未声明统一的第一方开源许可证。

---

<div align="center">

**星叙工坊，简单制作微电影。**

</div>
