# 卢浮宫虚拟博物馆

使用键盘和鼠标在卢浮宫漫游，靠近作品查看细节，切换中文和英文介绍。项目用于艺术史学习与博物馆教育，独立开发，与卢浮宫没有隶属关系。

## 快速开始

使用 Node.js 22.12 或更新版本，在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开[国家厅](http://localhost:3000/?room=711)、[希腊铭文厅](http://localhost:3000/?room=171)或[苏萨藏宝罐](http://localhost:3000/?case=231-2)。点击进入漫游，移动鼠标环视，WASD 行走，Shift 加速。单击作品或按 E 查看，Esc 返回，M 打开地图，C 浏览本厅藏品，P 查看展厅照片。

## 修改项目

- [展厅代码索引](src/rooms/README.md)按展厅或相邻展区归集布局、展品、材质和照片。场馆通用功能分别放在 [core](src/core/)、[catalog](src/catalog/) 和 [ui](src/ui/)。
- [维护指南](CONTRIBUTING.md)介绍如何新增展厅、替换图片和核查资源。运行 `npm run test:public` 可验证公开版。用 `python3 tests/test_repository_paths.py` 核对跨目录引用和清单。完整开发测试需要恢复离线媒体。
- [使用手册与更新记录](docs/TOUR.md) · [展厅与藏品登记表](reports/) · [来源和复原依据](SOURCES.md) · [研究资料](research/)

## 数据与图片

馆藏档案取自 2025 年 6 月卢浮宫馆藏数据库快照，共 250,769 条。档案计数包含未在展厅定位的藏品。展厅资料、估算和复核说明保留在维护文档中。

仓库直接提供 **693** 个图像文件。其余 **32,738** 项通过[资源清单](resources/media/)记录出处、署名和离线文件校验值。开发服务器和 `npm run preview` 按需请求馆方图片。网络中断和馆方链接变化可能影响部分图片。在线图片的分辨率和裁剪可能与离线版本不同，尤其是 233 厅图 7-1 的局部投影。

馆藏文字采用 Etalab 开放许可。图片适用各自的授权，参见[第三方署名](public/THIRD-PARTY.txt)和[馆方条款](https://collections.louvre.fr/en/page/cgu)。公开版不含汇集受限图片的离线成品、维护页、对照册和截图。

如持有同版 `Louvre.html` 并符合使用条件，可用 Python 3.9 或更新版本运行 `python3 scripts/restore_media.py ../Louvre.html` 恢复图像。完整媒体和离线打包需要数 GB 空间。单独托管静态构建产物时，Vite 的在线图片服务不会随之运行。
