# 拟议技术架构

状态：设计草案，待 NS-00 验证后冻结。

```mermaid
flowchart LR
  A[创意与资源] --> B[结构化剧本]
  B --> C[资源约束检查]
  C -->|冲突| D[局部修订建议]
  D --> C
  C -->|通过| E[分镜与连续性]
  E --> F[拍摄排期]
  F --> G[手机拍摄清单]
  G --> H[素材索引与粗剪]
  H --> I[项目与拍摄表导出]
```

## 建议实现

前端 React + TypeScript + Vite；分镜先 SVG；本地数据 IndexedDB；P0 排程使用有边界的确定性算法；所有生成结果必须通过资源 ID 和 schema 校验。可选 FastAPI 模型代理、OR-Tools、WebCodecs/FFmpeg 须按需实验，不列为 P0 的强制依赖。

原任务书中的 Project、Resource、Character、Scene、Shot、ShootingBlock、Asset、EditSegment、Revision 作为待冻结的数据契约基线。故事时间和现实排期分离；未知成本不按零计；未授权场地不排入已确认日程；锁定镜头不自动覆盖。

## 研发边界

领域模型和算法不依赖界面或模型服务。媒体文件默认留在本地。模型仅建议，确定性校验与用户确认决定是否应用。原项目数据不默认迁移或跨产品同步。
