# Long Distance · Shoegaze Listening Club

[进入银河](https://shoegazingclub.vercel.app/) · [天涯共此时](https://shoegazingclub.vercel.app/?club=1) · [城市来信](https://shoegazingclub.vercel.app/?view=earth) · [Design Studio](https://shoegazingclub.vercel.app/studio.html)

地球这一端是听歌的人，星团那一端是录下这些歌的人。银河是两边交会的地方。

从首页往上滚，选择城市读乐迷来信，点编辑选曲下的「乐队档案」，穿过银河去看乐队。反过来，滚到 Galaxie 500，选中《On Fire》，向上滚过银河回到札幌。选「聊唱片」写一句话，或从这里回到原来的 CD。

在银河拖动星尘球，松手后等字母重新聚拢。向下滚动穿过六个星团，停在半途看合照从星尘里显影。反向滚动可以沿原路退回。每一站有五组相邻的音乐人，点旁边的照片可以换一个主角。六条路径是编辑选集，包含盯鞋、梦幻流行与相邻风格。保留「编年史」入口，可以按时间翻阅早期档案。

- **看唱片**　把指针停在照片上，三张 CD 会摊开。手机点主角照片或「唱片」。选中后可去 Bandcamp 或 Apple Music 查看该发行，部分页面指向再版。年份按首次发行标注。
- **逛星团**　滚轮或上下滑动直接控制前进距离，也可以拖动星点下的细线。方向键和底部星点可以直达。手机在银河横划转动星尘球，在近景横划换乐队。点「乐队索引」，试着搜「厦门」或「On Fire」。
- **边听边聊**　有对应现场的乐队可点「Live」。点「聊这张」会把乐队和唱片名加到草稿里，保留原文，等你自己发送。

在银河或星团按 H 收起或恢复界面，隐藏时仍可滚动，按 F 切换全屏，空格控制播放。按 G 往返地球与银河。点「地球仪」进入独立的桌面地球仪，可以用旧版的转轮、半球和随身听。

## 天涯共此时

用两个浏览器分别打开 `/?club=1`。起个网名，发表第一封来信。另一边可以回复、点网名看该访客的来信，或者打开「影像簿」。点右上角的链接图标复制当前城市或乐队地址，每条来信也能单独分享。

- **共同播放**　在 Live 现场或自己的 YouTube 小窗里点「共听」，也可以在「约人共听」附上原创曲。勾选同步，发表后按播放。另一端须自行点击「跟着听」。公共房间每次有一位领听者。可随时退出，邀请中附的时刻会保留。
- **时间线**　[播放器](dist/cinema.js) 保留官方 iframe。同步传递视频 ID、标题、播放状态和时间，不代理媒体。切换视频时重新征得听众点击。浏览器自动播放限制、广告及直播的缓冲窗口可能造成偏差。仅本地导入的音频支持无画面播放，上传图片和短片走单独的发布入口。
- **城市和乐队**　公共房间按城市和乐队筛选。网名后四位区分相同昵称。城市由发信人选择，不采集 GPS。打开地球时，带有来信的城市会亮起，城市卡显示最新一封来信。

## 运行

完整版本需要 Node、Vercel Functions、同项目的私有 Blob 存储和区域 Runtime Cache。在项目根目录配置 [vercel.json](vercel.json)，保持 API 与站点同域，启用 HTTPS。生产和预览使用不同的数据前缀。凭据由平台在连接存储后提供，不提交到 Git。运行 `npm install` 和 `npm run build`。构建会验证星图、路由、访客权限、两套独立 DOM 的收发以及 YouTube 模拟接口，Vercel 构建还会在隔离目录验证存储读写和并发提交。正式更新请先部署预览分支。运行 `node studio/check-public.mjs` 从站外检查线上页面、访客身份与空白投稿拦截，检查不会发送留言。

单看静态银河可以在项目根目录执行以下命令，再打开 [本地银河](http://localhost:8000/)。这个命令不提供聊天接口。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

在 Windows 上也可以将 `python3` 换成 `py`。使用 HTTP 服务可让浏览器正常读取画布所需的地理图层。Vercel 工程根目录是仓库根目录，静态输出目录为 `dist/`。

| 入口 | 可以体验 |
| --- | --- |
| [银河首页](http://localhost:8000/) | 旋转粒子球，听站内原创曲，导入本机音乐 |
| [地球村](http://localhost:8000/?view=earth) | 17 座城市的分享和乐队入口 |
| [星团](http://localhost:8000/?view=clusters) | 从 Galaxie 500 出发，探索 30 组乐队的 90 张唱片 |
| [指定乐队](http://localhost:8000/?band=slow) | 直达 Slowdive，将 slow 替换为 bands.js 中的其他乐队 ID 可切换 |
| [夜间地球](http://localhost:8000/?view=night) | 在星空下寻找城市和乐迷 |
| [地球仪](http://localhost:8000/?view=globe) | 拖动球面，转动底座滚轴，点亮城市 |
| [半球](http://localhost:8000/?view=horizon) | 收起侧窗，拉近看乐迷所在的城市 |
| [唱片史](http://localhost:8000/?view=galaxy) | 滚轮或滑动翻阅 1984—2024 年的 16 个节点 |
| [全部星图](http://localhost:8000/?view=stars) | 从全景直接选唱片，打开档案与演出 |
| [随身听](http://localhost:8000/?view=pearl) | 拖动外圈调音量，按 HOLD 进入纯听 |
| [Design Studio](http://localhost:8000/studio.html) | 预览九个界面、切换桌面与手机尺寸、下载经典视觉素材 |

## 3D 资产

[Blender 工程](studio/Noctiluca.blend)　·　[修改和导出](studio/README.md)　·　[WebGL 着色器与交互](dist/noctiluca.js)

首页中央的星尘球使用原生 WebGL，加载 1.4 MB 的预烘焙点云。根据窗口面积和帧间隔采样，完整模型含 175,000 个点。播放站内原创曲或导入本机曲目后，支持 Web Audio 的浏览器会用低频能量驱动粒子起伏。界面底部的波形是可拖动的进度控件，不表示曲目实际波形。

## 镜头和星团

[space.js](dist/space.js) 里有六组常驻场景节点。一台 Three.js 透视相机沿 Catmull–Rom 曲线前进。每颗星有一对空间坐标，分别落在远景旋臂和近景颗粒层上。照片沿用静态档案原图，粒子聚散时用颗粒蒙版显影。唱片和照片控件按同一相机投影定位，支持鼠标、触屏与键盘。

[track.js](dist/track.js) 把滚轮、触摸和导航事件转换为 −1 到 6 的连续距离。−1 是地球，0 是银河全景，整数 1 到 6 是六处近景。滚动能随时接管导航。启用系统「减少动态效果」会跳过惯性。WebGL 2 不可用时，浏览器仍用同一套相机和粒子坐标做软件绘制。

[Three.js r180](dist/three.min.js) 随项目提供，保留 [MIT 许可](dist/three-LICENSE.txt)。仅在重建依赖时需要 Node 18 或更新版本、npm 和 POSIX shell。在仓库根目录运行 `sh studio/rebuild-three.sh dist` 可按锁定版本重建并校验摘要。运行 `node studio/test-flight.cjs` 检查反向滚动、中断、边界和五种更新频率下的阻尼响应。

## 合照和城市

- [drift.js](dist/drift.js) 绘制合照前的散粒，随鼠标轻轻让开、回落。站内档案使用静态原图与星尘蒙版，前景粒子独立生成。
- 进入乐队的「档案」后，选择「导入合照」才会采样照片。支持 24 MB 以内的 JPG、PNG、WebP 或 AVIF，解码取决于浏览器。照片和点云只在当前页面中使用，点「还原」或刷新后清空。切换乐队或拉远再靠近会保留各自的选择。
- [plates.js](dist/plates.js) 接收所选文件，[plate-worker.js](dist/plate-worker.js) 用 [sample.js](dist/sample.js) 处理亮度、对比和细节，估算起伏。单张照片只能估算正面深度。[silver.js](dist/silver.js) 在同一趟飞行里绘制点云。用 `node studio/test-samples.cjs` 和 `node studio/test-dust.cjs` 检查采样、变形、换图和回位。
- [routes.js](dist/routes.js) 按所选发行、乐队、上次去过的城市匹配编辑选曲。14 座城市与档案乐队对应，3 座显示相近推荐。[coast.js](dist/coast.js) 处理地球、聊天草稿和返回唱片。转场保留现有播放队列。执行 `node studio/test-routes.cjs` 验证城市和乐队之间的链接。

## 项目结构

- [index.html](dist/index.html) 是应用入口。[club.js](dist/club.js) 负责播放和歌曲旁注。[salon.js](dist/salon.js) 管理云端共听室。
- [earth.js](dist/earth.js) 负责地球投影与惯性。[sky.js](dist/sky.js) 负责星图视差与档案导航。
- [constellations.js](dist/constellations.js)、[prompts.js](dist/prompts.js) 和 [live-links.js](dist/live-links.js) 分别保存唱片史料、曲目提问和现场出处。调整唱片顺序时，同步检查提问顺序和 `sky.js` 内的图像及关联索引。
- [studio-controls.js](dist/studio-controls.js)、[feel.js](dist/feel.js) 和 [link.js](dist/link.js) 负责浮窗、转轮反馈和 YouTube 链接解析。
- [studio.html](dist/studio.html) 是交互样板。[Long-Distance-UI.zip](dist/Long-Distance-UI.zip) 为 V7 历史素材快照。V8 前端以本仓库的 dist 目录为准。
- [cluster.js](dist/cluster.js) 控制星团、静态相片显影、CD 展开和选中状态。[bands.js](dist/bands.js) 保存乐队简介、三张代表作、原始网页与逐图署名。现场通过 live-links.js 里的 bandId 关联。
- 在仓库根目录执行 `node studio/check-archive.cjs`，离线检查分组、页面链接格式、引文、影像、发行和 YouTube ID。检查不访问外部媒体。

## 试听和隐私

- [同源接口](api/club.mjs) 通过 [请求处理器](server/club.mjs) 写入 [私有 Blob](server/archive.mjs)。只有公开的来信与已发表附件会回传给访客。每次写入检查版本，冲突时重读并重试。页面可见且共听室开启时约每 3 秒拉取变化，跟随时约 1.7 秒。最近到访与领听进度使用短期缓存，网络中断或缓存过期可能使同步结束。
- 公开测试采用匿名访客 Cookie，没有实名账户。每台浏览器可以取回自己的来信。清除 Cookie 后无法恢复权限。支持本机隐藏和举报，两个不同网络标识举报会隐藏该条目。网络标识摘要用于短期限流和关联举报。上线须关注存储、流量和函数额度。没有专人审核后台。
- 保留最近 400 条公开来信。每条可传一张图片或一个短片，最大 24 MiB。JPG、PNG 和 WebP 在前端缩放转码。MP4、WebM 分块上传，服务端检查类型、大小、所有权和文件头，按 Range 传输。附件对外可看 30 天，存储设 31 天过期，按 UTC 清理。原视频可能包含拍摄信息。请勿上传无权发布的内容。
- 试听曲 `snow.mp3` 为项目原创。用户选择的音频仅在本机播放。刷新后重新选择原文件，可找回对应旁注。私人旁注、昵称和偏好保存在当前浏览器。
- Live 收录 20 个外部现场与录音室演出链接。选择预览才会打开 YouTube 官方播放器，收起时停止播放。能否嵌入取决于视频方和所在地区。振动和原生全屏取决于浏览器与设备。
- 星团里有 17 张来自 Wikimedia Commons 的照片，缩放、WebP 转码、页面裁切与调色遵循各图原许可。其余 13 张仅作档案评论和识别用的来源缩略图，包含灯光字标与演出封面，版权归原权利人。每组的「档案」都有来源。公开再利用前请确认具体授权。UI 素材包不含这些照片。
- 编年史的唱片封套为项目原创意象图。地图来源见 [SOURCE.txt](dist/SOURCE.txt)。字体授权见 [Cormorant Garamond](dist/heading-OFL.txt)、[DM Mono](dist/mono-OFL.txt) 与 [DM Sans](dist/starlight-OFL.txt)。

## 版本

| 提交 | 内容 |
| --- | --- |
| v1 · 地球村 | 城市相遇、本机共听、聊天与时间旁注 |
| v2 · 银河档案 | 半球视角、惯性转动、银河时间线、Live 现场与视觉样板 |
| v3 · Noctiluca | 银蓝星尘球、3D 旋转、声音响应、沉浸模式与夜间地球 |
| v4 · 星团 | 六条路径、乐队群像、悬停展开的 CD、发行页、现场与带唱片名的聊天草稿 |
| v5 · 连续银河 | Three.js 三维相机、星尘显影、双向滚动、星团间保留唱片选择与沉浸浏览 |
| v6 · 本地合照 | 照片采样、深度估算、点云与鼠标扰动 |
| v7 · 银河两岸 | 回到真实档案主线，接通地球与六个星团，选中唱片可带到城市 |
| v8 · 天涯共此时 | 公共留言、回复、城市来信、媒体附件、同步领听和可切换大小的 YouTube 窗口 |
