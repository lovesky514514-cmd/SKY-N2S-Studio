# 白模与骨骼动作技术预研

固定 Mesh2Motion 上游 342da14956893dab0d2a4687588c2ce09f423e01。已读取 LICENSE-MIT.MD、LICENSE-CC0.MD、RigConfig.ts、ModelVariationSwitcher.ts、AnimationLoader.ts、AnimationPlayer.ts、ImportedAnimationRetargeter.ts、SkinningAlgorithm.ts；实际核对人体 GLB 文件路径、Git blob SHA 和大小。以下为最初技术调研记录；当前仓库已包含清单中的资产。

- 采用预绑定的人体模型优先，不重复自动绑骨。基础人体与女性 mannequin 的上游归属 Quaternius；上游 RigConfig 明确标注其他某些模型不同许可，不能把整库所有变体一概当 CC0。
- 选定 18 个 GLB（3个模型/骨架资源与15个动作），总计 2885976 bytes，未含 Three.js 引擎。资产清单 assets/previs-manifest.json；脚本 python scripts/fetch_previs_assets.py 从固定版本下载，校验 Git blob SHA、字节数、GLB 2.0 头。
- 上游 AnimationLoader 使用 MeshoptDecoder：资产不能假定可用裸 GLTFLoader 读取，必须配置 meshopt。每个动作 GLB 存一个 clip；需要验证模型实际 joint 名、绑定姿态、比例、动画通道。模型不一致时参考 ImportedAnimationRetargeter 的必要人体链映射；不可仅按骨骼名称硬套。
- Three.js SkeletonUtils.clone 为每个演员复制独立骨架，AnimationMixer 驱动动作。故事时间轴负责位置和相机，动作优先用原地 clip，避免 root motion 双重位移；按时间 seek 还原姿态，混合过渡需单独验证。道具挂手骨，座椅/门等交互需位置匹配，IK 可参考 Mesh2Motion 权重/链条实现后续开发。
- 初次验收先做两人教室戏：进门、行走、坐下、交谈、点头、起身，镜头切换和推近；通过浏览器录屏、骨骼变化检测和渲染帧比较验收。
- 参考 Quaternius Universal Base Characters / Universal Animation Library、Mannequin.js（GPLv3，仅参考）、human_doll（未确认 LICENSE，不复制）。详见 https://github.com/Mesh2Motion/mesh2motion-app/tree/342da14956893dab0d2a4687588c2ce09f423e01 。

该文档记录初期技术研究，不代表当前剥离版本已完成渲染验收。
