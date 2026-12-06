# 剪辑界面技术参考

- Omniclip：https://github.com/omni-media/omniclip （MIT；已阅读其 time-ruler、playhead、toolbar 和 timeline 样式源码）。
- 本次仅参考交互结构，独立实现时间尺、播放头、缩放、分割、删除与拖放，未复制或嵌入第三方引擎。
- N2S 当前仍使用原单视频轨顺序剪辑模型。多轨、转场、浏览器 MP4 导出不在本次实现范围；FFmpeg 本地导出路径保留。
