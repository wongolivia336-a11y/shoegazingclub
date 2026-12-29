# Long Distance · Shoegaze Listening Club

在地球仪上遇见一个人，听一首歌，把一句话留在那一秒。

这份初版收录地球仪、城市乐迷、随身听、气泡聊天和歌曲旁注。城市乐迷与回复是模拟的。双窗口模式可在同一浏览器的两个标签页里试用。

## Run

在仓库根目录运行以下命令，然后打开 [本地地球村](http://localhost:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

网页直接使用 HTML、CSS 和 JavaScript。无需安装依赖或构建。部署时以 `dist/` 为静态站点根目录。

## 音乐与素材

- `snow.mp3` 是项目的原创试听曲。乐队曲名属于推荐信息。可导入自己的音频在本机播放。
- 聊天仅保留在当前页面，旁注和昵称保存在本机浏览器中。
- 地理数据出处见 [SOURCE.txt](dist/SOURCE.txt)。字体授权见 [Cormorant Garamond](dist/heading-OFL.txt) 与 [DM Mono](dist/mono-OFL.txt)。
