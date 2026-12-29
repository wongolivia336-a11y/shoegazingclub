# Noctiluca

四层星尘在同一团噪声场中起伏。沿轮廓看过去，许多薄层在一个像素里相遇，就成了一条亮边。

## 编辑球体

[Noctiluca.blend](Noctiluca.blend) 使用 Blender 4.3.2 制作。启动相机视图并按 F12 可查看 Cycles 预览。场景自带几何节点和发光材质，无需外部贴图。网页直接读取 [shell.bin](../dist/shell.bin)，不会下载 Blender 工程。

- Membranes 集合含 Tide、Fold、Veil、Spray 四层。建议调节基础网格的顶点位置、物体变换和顶点属性 lumen。保留各层的名称与顶点数。
- 编辑后保存文件，在仓库根目录执行下面的命令。导出只写入基础网格和亮度，材质和相机由网页着色器单独处理。
- 导出采用网页坐标，Y 向上，Z 朝向观察者。每个点占 8 字节，按 X、Y、Z、亮度排列。每分量为一个小端有符号 16 位整数，除以 16384 得到浮点值。数据以固定种子打乱，支持减少采样数。

```sh
blender -b studio/Noctiluca.blend --python-exit-code 1 --python studio/build.py -- --export
cp studio/shell.bin dist/shell.bin
```

从头生成同样的工程可在空文件夹单独放一份 [build.py](build.py)，执行 `blender -b --factory-startup --python-exit-code 1 --python build.py`。会覆盖脚本同目录的同名工程和点云。

## 远景和启动帧

在仓库根目录运行 `sh studio/plates.sh`。需安装 C++17 编译器和带 WebP 的 ImageMagick（convert 命令）。脚本更新远景 lane.webp 和首帧 veil.webp。它使用固定随机种子，不同标准库的正态分布算法可能产生不同细节。

[noctiluca.js](../dist/noctiluca.js) 对近景粒子做三维旋转、形变和透视投影，随低频能量改变亮度。远处的弥散星云为预渲染图层，更近的浮尘和星尘球独立运动。若无法创建 WebGL 上下文，Canvas 2D 读取同一份三维坐标并降低采样率。系统开启减少动态效果时，持续动画停止，拖动和导航保留。
