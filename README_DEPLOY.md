# Healing City Lab · R18 部署使用说明

## 为什么此前页面变成白底、图片消失？

截图呈现浏览器默认 HTML 样式（白底、黑字、破图标志），说明服务器或预览器没有成功找到/读取 CSS 和图片资源。R16 压缩包内原本含有 CSS、JavaScript 与图片；问题常见于只打开 ZIP 内的 index.html、只上传单个 HTML、将文件放在多层目录、服务器错误返回 HTML 代替 CSS、缓存未更新等。无法仅凭截图断定是哪一种。

## 正确部署（任意静态托管/FTP）

1. 解压本 ZIP。不要直接在压缩包中双击 index.html，也不要只上传一个 index.html。
2. 进入解压后文件夹，选中里面**全部**文件和文件夹上传至网站根目录，保证 `index.html` 与 `style.css`、`app.js`、`data.js` 同一级；并且 `assets/`、`pages/`、`pdfs/` 均在其下。不要再额外套一层文件夹。
3. 上传完成后，直接用浏览器打开：
   - `https://你的域名/style.css` — 必须能显示 CSS 文本，不应返回404或网站首页 HTML。
   - `https://你的域名/app.js` — 必须能显示 JavaScript 文本。
   - `https://你的域名/assets/healing-city-icon.png` — 必须能看到彩色网站 LOGO。
   - `https://你的域名/deploy-check.html` — 会显示常用资源的检测状态。
4. 清除 CDN/浏览器缓存；重新打开站点。网页通过 `?v=20261211-r17` 读取新样式和脚本。

## 本地电脑预览

- Windows：解压后双击 `preview-local.bat`，使用 Python 启动本地 HTTP 服务器，再在浏览器打开 `http://localhost:8765/`。
- macOS / Linux：运行 `bash preview-local.sh`；若未安装 Python 3 请先安装。
- 如不启动服务器，直接打开 `index.html` 也可以查看基本页面；个别浏览器对文件协议及多媒体访问有限制。

## 保留内容

6条疗愈动态（合并山水情境与榕湖—叠彩工坊后的数量）、飞凤小学启用与厦门论坛活动、10月22日工作坊、项目页、8位团队成员、独立论文成果及PDF均保留；R18调整学术交流首图、工作坊首屏设计，并增加郝婉汀个人照片。

注：资源检测由浏览器执行。如果在某些平台采用额外的权限/缓存策略，需要同时检查其托管控制台配置。
