# GitHub Pages 测试部署

当前开发仓库为 private；不自动改变可见性或公开发布。手动部署前，请确认赛事与素材公开要求，以及项目发布权限。GitHub Pages 公网网站不等同于私有测试，即使源仓库为 private；GitHub Free 仅支持 public 仓库，Pro 等计划支持 private 仓库。

1. 仓库 Settings → Pages → Build and deployment → Source → GitHub Actions。
2. Actions → Deploy N2S test site → Run workflow → main → Run workflow。
3. 成功后查看该工作流的部署地址；默认预计 https://lovesky514514-cmd.github.io/SKY-N2S-Studio/ 。此地址尚未部署验证。

工作流只打包 index.html、previs.html、cut.html、src/、assets/ 与 .nojekyll；不打包立项书、内部研发文档、Git 元数据、测试记录或 Python 脚本。发布的浏览器代码和模型可被访问者下载。工作流仅手动触发，不在每次提交时自动公开。

测试入口：
- 首页：资源、剧本、分镜、排期、备份。
- previs.html：三维预演（独立示例）；从分镜页打开项目预演。
- cut.html：本地视频粗剪、字幕及剪辑工程导出。真实视频不随站点部署；浏览器本地存储与当前站点 origin 绑定，注意同一 github.io 子域下项目路径不隔离存储。
- Python FFmpeg 不在 Pages 上运行，需在本机按 README 使用。

基线 6e331fc：Actions run 47609212110 成功，48/48 Node 测试及11项预演浏览器检查通过。此验收不覆盖完整粗剪、真实 MP4 编码或整个网站端到端流程。Pages 实际部署尚未运行。
