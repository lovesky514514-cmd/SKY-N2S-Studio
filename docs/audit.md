# NS-00 初步审计

日期：2026-12-04
状态：DOING（初步只读检查）

## 旧项目

仓库：https://github.com/lovesky514514-cmd/novel2script-ai

已通过 GitHub 读取默认分支 main 的根目录及 README。根目录含 backend、frontend、docs、run_app.py、start_one_click.bat。README 描述 FastAPI/React、TXT/MD 导入、场景拆分、YAML/TXT 导出、角色和非现场对白来源守卫。

候选复用模块：`backend/app/services/final_result_guard.py`、`backend/app/services/character_guard.py`、YAML schema、剧本导入流程。尚未完成具体源码检查、版本 SHA 固定、构建或回归验证；不能认为复用已通过。未发现根目录 LICENSE 文件，代码与比赛条款的授权须另行核验。

## 技术调研

243 个仓库的检索索引见 `research/`。该清单不是逐仓源码、功能或许可证审计结果。引入前核验确切版本、权属、维护状态和实际运行；优先自研约束与连续性核心，不直接复制未授权代码。

## 新工程

初始文档基线，暂无软件代码。旧仓库未被修改。实际构建、浏览器测试、算法性能和真实影片验收均 NOT RUN。
