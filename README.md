# SKY-N2S-Studio · 技术核心

面向校园微电影的资源约束创作与三维预演技术库。当前版本不包含网页、界面、前端开发服务器或网站部署。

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

保留固定版本的 GLB 人体、骨架、15 个动作、资源清单与许可文件，以及 Three.js r180、Meshopt 和骨骼计算。渲染适配器需要调用方提供兼容 WebGL 的 canvas；它不是独立的服务端 GPU 渲染服务。已移除用户界面监听、鼠标控制、页面和播放器。

## 剪辑

本机安装 FFmpeg 后：

```sh
python scripts/render_cut.py n2s-edit.json media output.mp4
```

生成器为条件概率与规则模型，并非神经语言模型。保留已有技术测试；本次剥离后的结果以新的 Core technical acceptance 为准。原始前端与设计迭代仅保留在 Git 提交历史中，不进入当前源代码树。
