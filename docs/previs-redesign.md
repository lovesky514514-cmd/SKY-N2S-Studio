# 影视预演重设计：动态优先

日期：2026-12-04。原二维分镜界面经用户评审不通过。旧版 preview.html 仅保留作历史实验，不作为新版验收基线。

## 实际参考源码及决定

| 项目 / 固定源码 | 阅读位置 | 借鉴方案 |
|---|---|---|
| [Storyboarder](https://github.com/wonderunit/storyboarder/tree/8b81a25c71d5f7ca46e8d5b8e3d4f7b3968f95c2) | src/js/shot-explorer/ShotMaker.js; src/js/shot-explorer/ShotsRule/HorizontalOneThirdRule.js; src/js/shot-generator/utils/cameraUtils.js | 根据人物骨骼范围与景别计算构图，相机实际渲染缩略图，相机切换缓动 |
| [Three.js](https://github.com/mrdoob/three.js/tree/d35bf7c7306c60192bd6e0b44152aa1d9108142a) | src/cameras/PerspectiveCamera.js; src/animation/KeyframeTrack.js | 实际三维透视相机，属性动画；本轮先独立实现时间状态 |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas/tree/7b91435c301d530351dcf5ebb91dd139c002e405) | packages/ui/src/components/timeline/Playhead.tsx; SceneTrack.tsx | 帧数决定片段宽度、播放头位置，seek 和播放共用状态 |
| [OpenShotDesigner](https://github.com/koosoli/OpenShotDesigner/tree/0c7dca7b986dc3a7a4eb142b471d23d1e66dbe6e) | src/components/canvas/FloorPlanCanvas.tsx | 分层场景对象与 waypoint 路径；GPLv3，仅参考思想 |
| [Theatre.js](https://github.com/theatre-js/theatre/tree/6ea82b938ea49609489f6377ded693ccc6ee8f5b) | packages/studio/src/panels/SequenceEditorPanel 下的关键帧、曲线和播放头文件已定位，尚未逐行研读 | 编辑器 AGPLv3，不直接移植 |

文档参考：[Unreal Sequencer](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-sequencer-movie-tool-overview)、[Blender Storyboarding](https://docs.blender.org/manual/en/5.0/video_editing/storyboarding/index.html)、[FrameForge tweening](https://support.frameforge.com/article/80-question-can-i-use-frameforge-to-create-animations)。未声称运行所有参考软件或直接复制代码。

## 新版设计

- 默认主视图：真正的摄影机取景及可播放 animatic；三维自由视角和二维平面图按需开启。
- 底部剪辑轨与人物/摄影机/物体轨共用整数帧时钟。镜头真实时长决定片段宽度，播放头、渲染与属性同步；后续实现拖动、调整长度及拆分。
- 镜头含 shotId、cameraId、帧数、人物位置与朝向、焦距、target、关键帧和动作 clip 引用；故事顺序与真实排期分离。
- 渲染拟用 Three.js PerspectiveCamera、GLTFLoader、AnimationMixer、OrbitControls、TransformControls。使用低多边形人物和校园环境；逐项记录模型资产许可。网络依赖安装不可用，本轮未接入 Three.js。
- 剧本动作转成可编辑运动指令：步行、坐下、转身、对话、拿取道具；模型仅提出建议，资源与镜头保护门禁必须保留。
- 本轮 src/previs/timeline.js 独立实现时间轴、相机切换、位置、朝向、目标、焦距及三种插值。尚未接入主界面或渲染。

## 实际测试

- PASS actor and camera share exact frame
- PASS camera cut at frame boundary
- PASS seek clamps bounds
- PASS hold interpolation
- PASS smooth interpolation
- PASS shortest yaw arc
- PASS duplicate key time rejected
- PASS nonfinite frame rejected
- PASS invalid optics rejected
- PASS long lens narrows FOV
- PASS clock playback pause seek end
- PASS duplicate shots rejected

12/12：在隔离 JS 环境使用同一源代码和测试体（剥离 import/export、轻量断言）执行；没有执行 Node runner 或浏览器，算法通过不等于界面通过。首次尝试因隔离环境缺少 structuredClone 导致4项失败；改用 JSON 快照后复验通过。

## 验收门槛（未完成）

1. 实际三维相机画面、人物动作与相机推拉摇移，禁止静态形状伪装预演。
2. 同一时间轴支持播放、暂停、拖动播放头、自动切镜头、关键帧编辑；缩略图由真实镜头生成。
3. 同一校园微电影场景有至少三种不同构图、连贯动作，保留真实资源检查。
4. 新 UI 通过真实浏览器操作、录屏、移动端与性能验证；不以换色或旧预览作为通过依据。
