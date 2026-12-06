# Browser MP4 export

The Pages build packages the pinned upstream single-thread runtime from npm: @ffmpeg/ffmpeg 0.12.15 (wrapper) and @ffmpeg/core 0.12.10 (WASM). No separate service or upload is needed. The runtime is downloaded lazily from the same origin when export is requested. It uses a dedicated Web Worker; cancellation terminates it. Source files are read locally. Current limits: 40 segments, 96 MiB total input, 600 seconds output. Output: 720p H.264, AAC stereo, 24 fps, selectable MP4 mov_text subtitle track when captions are present. JSON/SRT remain available. Native CLI remains available for larger work. Locally serving studio/ without the vendor files requires packaging the pinned packages first; a local service implementing /render is optional.

## Upstream source and licenses

- Wrapper: https://github.com/ffmpegwasm/ffmpeg.wasm (version 0.12.15; upstream MIT license).
- Core: https://github.com/ffmpegwasm/ffmpeg.wasm (core 0.12.10; GPL-2.0-or-later build). Its build scripts and dependency revisions are maintained in the upstream repository.
- FFmpeg source: https://github.com/FFmpeg/FFmpeg ; upstream build uses FFmpeg n5.1.4 and external libraries including x264, whose licenses apply.
- Exact distributed packages: https://www.npmjs.com/package/@ffmpeg/ffmpeg/v/0.12.15 and https://www.npmjs.com/package/@ffmpeg/core/v/0.12.10. Upstream license files shipped with the packages are retained.
