# Long Distance · Shoegaze Listening Club

在地球仪上遇见一个人，听一首歌，把一句话留在那一秒。

在银河拖动星尘球，松手后等字母重新聚拢。点 Long Distance 或向下滚动进入粒子暗房，继续前进穿过六个星团。反向滚动可以沿原路退回。每一站有五组相邻的音乐人，点旁边的照片可以换一个主角。六条路径是编辑选集，包含盯鞋、梦幻流行与相邻风格。保留「编年史」入口，可以按时间翻阅早期档案。

- **看唱片**　把指针停在照片上，三张 CD 会摊开。手机点主角照片或「展开 3 张 CD」。选中后可去 Bandcamp 或 Apple Music 查看该发行，部分页面指向再版。年份按首次发行标注。
- **逛星团**　滚轮或上下滑动直接控制前进距离，也可以拖动星点下的细线。方向键和底部星点可以直达。手机在银河横划转动星尘球，在近景横划换乐队。点「乐队索引」，试着搜「厦门」或「On Fire」。
- **边听边聊**　有对应现场的乐队可点「看现场」。点「聊这张」会把乐队和唱片名加到草稿里，保留原文，等你自己发送。

在银河或星团按 H 收起或恢复界面，隐藏时仍可滚动，按 F 切换全屏，空格控制播放。点「地球村」会进入夜间地球，右上角的太阳可以切回日间亚克力地球。

## Run

这是一个静态站点，无需安装依赖或构建。在仓库根目录执行以下命令，再打开 [本地银河](http://localhost:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

在 Windows 上也可以将 `python3` 换成 `py`。使用 HTTP 服务可让浏览器正常读取画布所需的地理图层。部署时选择 `dist/` 作为站点根目录。

| 入口 | 可以体验 |
| --- | --- |
| [银河首页](http://localhost:8000/) | 旋转粒子球，听站内原创曲，导入本机音乐 |
| [粒子暗房](http://localhost:8000/?view=dust) | 拨开银蓝星尘，导入自己的合照，反向滚动还原银河 |
| [星团](http://localhost:8000/?view=clusters) | 从 Galaxie 500 出发，探索 30 组乐队的 90 张唱片 |
| [指定乐队](http://localhost:8000/?band=slow) | 直达 Slowdive，将 slow 替换为 bands.js 中的其他乐队 ID 可切换 |
| [夜间地球](http://localhost:8000/?view=night) | 在星空下寻找城市和乐迷 |
| [地球仪](http://localhost:8000/?view=globe) | 拖动球面，转动底座滚轴，点亮城市 |
| [半球](http://localhost:8000/?view=horizon) | 收起侧窗，拉近看乐迷所在的城市 |
| [唱片史](http://localhost:8000/?view=galaxy) | 滚轮或滑动翻阅 1984—2024 年的 16 个节点 |
| [全部星图](http://localhost:8000/?view=stars) | 从全景直接选唱片，打开档案与演出 |
| [随身听](http://localhost:8000/?view=pearl) | 拖动外圈调音量，按 HOLD 进入纯听 |
| [Design Studio](http://localhost:8000/studio.html) | 切换界面样板、试按控件、下载视觉素材 |

## 3D 资产

[Blender 工程](studio/Noctiluca.blend)　·　[修改和导出](studio/README.md)　·　[WebGL 着色器与交互](dist/noctiluca.js)

首页中央的星尘球使用原生 WebGL，加载 1.4 MB 的预烘焙点云。根据窗口面积和帧间隔采样，完整模型含 175,000 个点。播放站内原创曲或导入本机曲目后，支持 Web Audio 的浏览器会用低频能量驱动粒子起伏。界面底部的波形是可拖动的进度控件，不表示曲目实际波形。

## 粒子暗房

入口示例 Afterimage 是为本站生成的虚构乐队合照。照片只在浏览器解码、采样一次。画面由 Three.js 粒子绘制，按屏幕分辨率选用最多 172,800 个点。鼠标移动和手指划过会留下逐渐衰减的局部扰动。缓慢横移可看到前景和背后的窗光产生视差。底部菱形可回到合照。

暗房和每支乐队的近景均有「导入合照」。支持不超过 24 MB 的 JPG、PNG、WebP 和 AVIF，能否解码取决于浏览器。文件和计算结果只在当前页面中使用，刷新即清空。点「还原」切回示例或原档案图片。乐队页的本地合照与该乐队关联，原资料、选中唱片和现场不变。

[sample.js](dist/sample.js) 用亮度、平滑的局部对比和构图估算起伏。示例另有三个人物的深度分层。单幅照片只提供正面信息，无法恢复真实距离或遮挡的背面。[plates.js](dist/plates.js) 负责导入和视图，[plate-worker.js](dist/plate-worker.js) 在后台采样。[silver.js](dist/silver.js) 将同一点的星尘与合照坐标交给着色器，根据视距、景深和指针轨迹计算位置与亮度。

执行 `node studio/test-samples.cjs` 和 `node studio/test-dust.cjs` 可离线验证采样、景深、局部扰动、回位及换图。

## 镜头和星团

[space.js](dist/space.js) 里有六组常驻场景节点。一台 Three.js 透视相机沿 Catmull–Rom 曲线前进。每颗星有一对空间坐标，分别落在远景旋臂和近景颗粒层上。未导入合照的乐队沿用静态档案原图和颗粒蒙版。唱片和照片控件按同一相机投影定位，支持鼠标、触屏与键盘。

[track.js](dist/track.js) 把滚轮、触摸和导航事件转换为 0 到 7 的连续距离。0 是银河全景，1 是暗房，整数 2 到 7 是六处近景。滚动能随时接管导航。启用系统「减少动态效果」会跳过惯性。WebGL 2 不可用时，浏览器仍用同一套相机和粒子坐标做软件绘制。

[Three.js r180](dist/three.min.js) 随项目提供，保留 [MIT 许可](dist/three-LICENSE.txt)。仅在重建依赖时需要 Node 18 或更新版本、npm 和 POSIX shell。在仓库根目录运行 `sh studio/rebuild-three.sh dist` 可按锁定版本重建并校验摘要。运行 `node studio/test-flight.cjs` 检查反向滚动、中断、边界和五种更新频率下的阻尼响应。

## 项目结构

- [index.html](dist/index.html) 是应用入口。[club.js](dist/club.js) 负责播放、聊天、双窗口和歌曲旁注。
- [earth.js](dist/earth.js) 负责地球投影与惯性。[sky.js](dist/sky.js) 负责星图视差与档案导航。
- [constellations.js](dist/constellations.js)、[prompts.js](dist/prompts.js) 和 [live-links.js](dist/live-links.js) 分别保存唱片史料、曲目提问和现场出处。调整唱片顺序时，同步检查提问顺序和 `sky.js` 内的图像及关联索引。
- [studio-controls.js](dist/studio-controls.js)、[feel.js](dist/feel.js) 和 [link.js](dist/link.js) 负责浮窗、转轮反馈和 YouTube 链接解析。
- [studio.html](dist/studio.html) 是交互样板。[Long-Distance-UI.zip](dist/Long-Distance-UI.zip) 是可下载的素材快照，改动样式或资产后需同步更新。
- [cluster.js](dist/cluster.js) 控制星团、静态相片显影、CD 展开和选中状态。[bands.js](dist/bands.js) 保存乐队简介、三张代表作、原始网页与逐图署名。现场通过 live-links.js 里的 bandId 关联。
- 在仓库根目录执行 `node studio/check-archive.cjs`，离线检查分组、页面链接格式、引文、影像、发行和 YouTube ID。检查不访问外部媒体。

## 试听和隐私

- 城市乐迷与回复是模拟的。同一浏览器的双窗口模式通过 BroadcastChannel 传递消息和播放状态，目前没有跨设备聊天室。
- 试听曲 `snow.mp3` 为项目原创。用户选择的音频仅在本机播放。刷新后重新选择原文件，可找回对应旁注。聊天保留在页面中，旁注、昵称和偏好保存在当前浏览器。
- Live 收录 20 个外部现场与录音室演出链接。选择预览才会打开 YouTube 官方播放器，收起时停止播放。能否嵌入取决于视频方和所在地区。振动和原生全屏取决于浏览器与设备。
- 星团里有 17 张来自 Wikimedia Commons 的照片，缩放、WebP 转码、页面裁切与调色遵循各图原许可。其余 13 张仅作档案评论和识别用的来源缩略图，包含灯光字标与演出封面，版权归原权利人。每组的「资料与影像」都有来源。公开再利用前请确认具体授权。UI 素材包不含这些照片。
- 编年史的唱片封套为项目原创意象图。地图来源见 [SOURCE.txt](dist/SOURCE.txt)。字体授权见 [Cormorant Garamond](dist/heading-OFL.txt)、[DM Mono](dist/mono-OFL.txt) 与 [DM Sans](dist/starlight-OFL.txt)。

## 版本

| 提交 | 内容 |
| --- | --- |
| v1 · 地球村 | 城市相遇、本机共听、聊天与时间旁注 |
| v2 · 银河档案 | 半球视角、惯性转动、银河时间线、Live 现场与视觉样板 |
| v3 · Noctiluca | 银蓝星尘球、3D 旋转、声音响应、沉浸模式与夜间地球 |
| v4 · 星团 | 六条路径、乐队群像、悬停展开的 CD、发行页、现场与带唱片名的聊天草稿 |
| v5 · 连续银河 | Three.js 三维相机、星尘显影、双向滚动、星团间保留唱片选择与沉浸浏览 |
| v6 · 粒子暗房 | 单张照片采样、三维点云、触摸与鼠标扰动、本地换图和回到银河 |

版本号对应提交记录。仓库保留可直接运行的静态文件，独立于原站点的私有托管配置。
