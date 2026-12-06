# 星叙工坊 · SKY-N2S Studio

**简单制作微电影。**

面向校园微电影的资源约束创作、三维分镜与预演工作室。

[在线工作室](https://lovesky514514-cmd.github.io/SKY-N2S-Studio/) · [独立三维验收](https://lovesky514514-cmd.github.io/SKY-N2S-Studio/3d-preview.html)

`studio/` 保留经过离线交互验收的完整前端；`src/` 保留独立技术核心。在线版支持本机浏览器项目保存、三步引导、剧本生成、真实三维分镜、动画预演、拍摄管理、剪辑清单和字幕导出。三维渲染需要 WebGL2，MP4 支持浏览器内单线程 FFmpeg.wasm 导出，无需安装或上传视频；原生 FFmpeg 仍可用于较大项目。

## 技术模块

| 模块 | 实现 |
| --- | --- |
| 剧本生成 | `src/film-generator.js`、`src/story.js`、`src/story-drafts.js` |
| 项目结构与校验 | `src/document.js`、`src/project-library.js`、`src/history.js` |
| 资源约束、预算与排期 | `src/core.js` |
| Fountain 剧本解析 | `src/fountain-import.js` |
| 分镜构图与走位 | `src/blocking.js` |
| 三维动作编译、时间轴与摄影机 | `src/previs/` |
| 剪辑决策、字幕与导出 | `src/cut/model.js`、`scripts/render_cut.py` |

## 执行测试

Node.js 22 或兼容版本；测试不需要前端，也无需安装外部 npm 包。

```sh
npm test
npm run check
python scripts/fetch_previs_assets.py
```

## 三维技术资产

保留固定版本的 GLB 人体、骨架、15 个动作、资源清单与许可文件，以及 Three.js r180、Meshopt 和骨骼计算。渲染适配器需要调用方提供兼容 WebGL 的 canvas；它不是独立的服务端 GPU 渲染服务。分镜和预演共用模型、动作、走位约束与摄影机。

## 剪辑

在线版采用 720P H.264/AAC，支持可切换的字幕轨道，浏览器导出上限为 40 个片段、96 MiB 原始素材、10 分钟成片。详见 [浏览器导出与依赖许可](docs/ffmpeg-wasm.md)。

本机安装 FFmpeg 后仍可使用：

```sh
python scripts/render_cut.py n2s-edit.json media output.mp4
```

生成器为条件概率与规则模型，并非神经语言模型。核心测试与浏览器视觉验收分开记录；真实 GPU 画面以在线实机复验为准。
