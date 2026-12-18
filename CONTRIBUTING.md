# 维护展厅和资源

## 找到需要修改的文件

| 任务 | 目录 | 工作内容 |
| --- | --- | --- |
| 走动、碰撞、空间和光照 | [src/core](src/core/) | walk、visit、palace、architecture、scene、galleryLight |
| 检索、说明和展柜 | [src/catalog](src/catalog/) | gallery、collection、caseNotes、caseViews |
| 菜单、地图和导览 | [src/ui](src/ui/) | ui、guide、minimap 和样式 |
| 跨厅通用模型 | [src/shared](src/shared/) | 造型、柜体和浮雕 |
| 修改一个展厅 | [src/rooms](src/rooms/) | 先查模块索引，再按馆藏号或 ARK 搜索 |
| 图片、原始来源和授权 | [public](public/) 与 [resources/media](resources/media/) | 图像路径保持稳定，清单按类别、编号段或 ARK 前缀分片 |
| 布局证据、照片比对与维护记录 | [research](research/) 与 [SOURCES.md](SOURCES.md) | 保留日期、精度和不同来源的分歧 |
| 导出和回归验证 | [reports](reports/)、[scripts](scripts/) 与 [tests](tests/) | 从代码和数据生成表格，避免只修改报表 |

## 新增展厅或作品

1. 在 [展厅表](reports/Louvre-rooms.csv) 核对馆方图区 ID、楼层和馆翼。同一厅号可能指向不同空间。用 `git grep -n 'cl010120874' -- src` 从馆藏 ARK 查找类似作品。
2. 在 `src/rooms/<模块名>/` 中维护关联文件。可以参考 [Campana](src/rooms/campana/) 的展柜、材质、图片和介绍，或参考 [Susa](src/rooms/susa/) 的双面展柜。保留既有 ID。分配新 ID 前先在 [作品表](reports/Louvre-art.csv) 中排查。坐标和尺寸使用米。
3. 按功能注册模块。展品集合参见 `src/catalog/collection.js`，建筑和场景通过 `src/core/architecture.js` 及对应的楼层模块接入。将照片定位点和说明分别接入 `src/ui/guide.js`、`src/catalog/caseViews.js` 和 `src/catalog/caseNotes.js`。按模块实际需要选择入口。新目录还应加入展厅模块索引。
4. 确认展品位置有照片或展柜资料支持。只有目录记录时先保留在图录。游览界面只显示作品内容，偏差、建模推断和修复事项放在研究资料里。
5. 用 `?room=711`、`?art=0` 或 `?case=231-2` 等入口验证视线、取景、步行路线、Esc 返回和中英切换。将展厅回归测试放在 `tests/`，完整数据环境可以运行 `npm run registers` 更新登记表。

## 查找和更新图片

```sh
npm run media:find -- /art/0.jpg
npm run media:find -- cl010089289
npm run media:check
```

`public/art` 存放主图、缩略图和投影贴图，`objects` 存放档案首图，`views` 存放多角度图片，`rooms` 存放现场照片，`maps` 和 `textures` 存放地图及建筑材质。分片内每行是独立的 JSON 对象，同一张照片可服务多个视角，同一路径只能登记一次。查找结果中的 `origin` 是分片位置。

要加入可公开的本地图片，先把图片放在对应位置。例如将下列信息保存到仓库外的 `../photo.json`，替换示例中的文件名、署名、来源和许可。

```json
{
  "path": "/rooms/example.jpg",
  "mode": "local",
  "source": "https://example.org/photo",
  "credit": "摄影者姓名与拍摄日期",
  "license": "CC BY 4.0"
}
```

首次添加使用 `npm run media:put -- ../photo.json`。替换同一路径时使用 `npm run media:put -- ../photo.json --replace`。命令会算出本地 SHA-256，更新分片和兼容离线读取器的 `media-sha256.json`。如手工编辑分片，可运行 `npm run media:sync` 重建校验清单。修改来源后重启 Vite。

外部图片使用 `"mode": "remote"`，填写馆方图片地址和已核对的离线文件 `sha256`，有档案号时附上 `ark`。不会因添加记录自动下载图片。馆方链接有效性需在联网预览时单独核实。请勿将仅限个人使用的照片加入公共 Git 历史。

按下列顺序验证变更。为防止误传整套恢复的照片，新增的 JPG 需逐一显式加入版本控制。

```sh
npm run test:public
npm run build
git add resources/media media-sha256.json
git add -f -- public/rooms/example.jpg
git diff --cached --stat
```

把使用新图片的模块、说明与测试一同提交。工作区中的离线成品、缓存和密钥不属于源码。
