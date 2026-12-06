# SKY-N2S-Studio

面向校园微电影的资源约束创作工作室。

输入故事想法、演员、设备、预算与可用时间，形成可执行的剧本、分镜和拍摄计划。

## 项目状态

G0 · 立项与技术预研 · 2026-12-04

本仓库独立于旧版 [Novel2Script AI](https://github.com/lovesky514514-cmd/novel2script-ai)。当前已实现部分 P0 功能与独立分镜组件，完整工作台仍在开发和验收。

## 开发目标

- 资源问卷与结构化剧本
- 演员、场地、设备、时间及预算约束检查
- 可编辑分镜与连续性校验
- 拍摄排期、移动端任务与素材登记
- 本地保存、拍摄表导出及可选粗剪

## 文档

- [原始立项书与开发任务书](docs/04_N2S_Studio_立项书与开发任务书.md)
- [项目立项](docs/project-charter.md)
- [技术调研索引（243 个仓库）](docs/research/N2S_Studio_repository_research.md)
- [技术调研 CSV](docs/research/N2S_Studio_repository_research.csv)
- [现状审计](docs/audit.md)
- [拟议架构](docs/architecture.md)
- [开发进度](docs/progress.md)

## 许可

本项目代码与素材的发布许可待确认。参考仓库的许可证须分别核验；第三方代码与资源已按各自许可引入，参见 THIRD_PARTY_NOTICES.md。

## 本地体验

运行 `python -m http.server 5173`，打开 `http://localhost:5173/` 体验主站。也可直接在浏览器打开 `preview.html` 体验独立分镜编辑器。`npm test` 运行核心回归（需 Node.js）。独立预览不等于完整工作台验收。

## 动态影视预演（实验版）

启动 `python -m http.server 5173` 后打开 `/previs.html`。Three.js r180 与18个GLB已随仓库分发，不依赖 CDN。支持独立14秒教室示例及当前项目剧本生成的可编辑预演。浏览器需要 WebGL2。

## 粗剪与导出

从素材页打开 `cut.html`，本地选择视频，调整入点/出点、顺序及字幕，导出 JSON/SRT/VTT/CSV。可重新连接源文件，不上传视频。安装 FFmpeg 后运行 `python scripts/render_cut.py n2s-edit.json media output.mp4`；加 `--proxy` 输出 360p。字幕单独导出，不自动烧录。

## 网页入口

`index.html` 是带真实 WebGL 预演的产品首页；`studio.html` 是完整创作工作台；`previs.html` 是三维编辑器；`cut.html` 是粗剪。所有路径可在 GitHub Pages 项目子目录运行。
