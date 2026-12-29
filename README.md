# Long Distance · Shoegaze Listening Club

在地球仪上遇见一个人，听一首歌，把一句话留在那一秒。

在银河拖动星尘球，松手后等字母重新聚拢。点 Galaxie 500 可以直接去 1988 年的剑桥，向下滚动则从 1984 年的 Cocteau Twins 读起。点开一张唱片，可以读乐队档案、找一场演出，或把一个问题带回聊天。

在首页按 H 收起或恢复界面，按 F 切换全屏，空格控制播放。手机上向上滑动进入时间线。点「地球村」会进入夜间地球，右上角的太阳可以切回日间亚克力地球。

## Run

这是一个静态站点，无需安装依赖或构建。在仓库根目录执行以下命令，再打开 [本地银河](http://localhost:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

在 Windows 上也可以将 `python3` 换成 `py`。使用 HTTP 服务可让浏览器正常读取画布所需的地理图层。部署时选择 `dist/` 作为站点根目录。

| 入口 | 可以体验 |
| --- | --- |
| [银河首页](http://localhost:8000/) | 旋转粒子球，听站内原创曲，导入本机音乐 |
| [夜间地球](http://localhost:8000/?view=night) | 在星空下寻找城市和乐迷 |
| [地球仪](http://localhost:8000/?view=globe) | 拖动球面，转动底座滚轴，点亮城市 |
| [半球](http://localhost:8000/?view=horizon) | 收起侧窗，拉近看乐迷所在的城市 |
| [唱片史](http://localhost:8000/?view=galaxy) | 滚轮或滑动翻阅 1984—2024 年的 16 个节点 |
| [全部星图](http://localhost:8000/?view=stars) | 从全景直接选唱片，打开档案与演出 |
| [随身听](http://localhost:8000/?view=pearl) | 拖动外圈调音量，按 HOLD 进入纯听 |
| [Design Studio](http://localhost:8000/studio.html) | 切换界面样板、试按控件、下载视觉素材 |

## 3D 资产

[Blender 工程](studio/Noctiluca.blend)　·　[修改和导出](studio/README.md)　·　[WebGL 着色器与交互](dist/noctiluca.js)

网页加载 1.4 MB 的预烘焙点云，使用原生 WebGL。根据窗口面积和帧间隔采样，完整模型含 175,000 个点。播放站内原创曲或导入本机曲目后，支持 Web Audio 的浏览器会用低频能量驱动粒子起伏。界面底部的波形是可拖动的进度控件，不表示曲目实际波形。

## 项目结构

- [index.html](dist/index.html) 是应用入口。[club.js](dist/club.js) 负责播放、聊天、双窗口和歌曲旁注。
- [earth.js](dist/earth.js) 负责地球投影与惯性。[sky.js](dist/sky.js) 负责星图视差与档案导航。
- [constellations.js](dist/constellations.js)、[prompts.js](dist/prompts.js) 和 [live-links.js](dist/live-links.js) 分别保存唱片史料、曲目提问和现场出处。调整唱片顺序时，同步检查提问顺序和 `sky.js` 内的图像及关联索引。
- [studio-controls.js](dist/studio-controls.js)、[feel.js](dist/feel.js) 和 [link.js](dist/link.js) 负责浮窗、转轮反馈和 YouTube 链接解析。
- [studio.html](dist/studio.html) 是交互样板。[Long-Distance-UI.zip](dist/Long-Distance-UI.zip) 是可下载的素材快照，改动样式或资产后需同步更新。

## 试听和隐私

- 城市乐迷与回复是模拟的。同一浏览器的双窗口模式通过 BroadcastChannel 传递消息和播放状态，目前没有跨设备聊天室。
- 试听曲 `snow.mp3` 为项目原创。用户选择的音频仅在本机播放。刷新后重新选择原文件，可找回对应旁注。聊天保留在页面中，旁注、昵称和偏好保存在当前浏览器。
- Live 收录 10 个外部演出链接。选择预览才会打开 YouTube 官方播放器，收起时停止播放。能否嵌入取决于视频方和所在地区。振动和原生全屏取决于浏览器与设备。
- 唱片封套为项目原创意象图。地图来源见 [SOURCE.txt](dist/SOURCE.txt)。字体授权见 [Cormorant Garamond](dist/heading-OFL.txt)、[DM Mono](dist/mono-OFL.txt) 与 [DM Sans](dist/starlight-OFL.txt)。

## 版本

| 提交 | 内容 |
| --- | --- |
| v1 · 地球村 | 城市相遇、本机共听、聊天与时间旁注 |
| v2 · 银河档案 | 半球视角、惯性转动、银河时间线、Live 现场与视觉样板 |
| v3 · Noctiluca | 银蓝星尘球、3D 旋转、声音响应、沉浸模式与夜间地球 |

版本号对应提交记录。仓库保留可直接运行的静态文件，独立于原站点的私有托管配置。
