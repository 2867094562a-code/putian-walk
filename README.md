# 走进莆田 · Putian Walk

莆田文旅互动三维漫游个人项目，包含湄洲妈祖祖庙、兴化府历史文化街区、广化寺、九鲤湖、木兰陂、南少林寺及场景间公交/轮渡接驳。

**正式发布版：V30.3（2026-12-16）**  
在线体验：https://putian.jayke0919.top/

## 本地运行

- Node.js 22 推荐。
- 安装：`npm ci`
- 体验原始正式发布文件：`npm run preview`，访问终端显示的本地地址；本项目还保留了 `dist/index.html`，可用于离线单人体验。
- 从源码构建：`npm run build`（会重新生成 dist/index.html）。
- 联机信令：`npm run room`。按需通过环境变量 PORT、PUBLIC_ORIGIN、STUN_URL、TURN_URLS、TURN_SECRET 配置；仓库不包含生产服务器凭据，不能把管理密钥提交到 Git。

## 版本与验证

本仓库由原 V30.2 源码检查点和 V30.3 受控修复补丁合并。V30.3 原始静态发布文件与房间服务按发布清单逐字节恢复，保留在 dist/index.html、room-server.mjs。
源码重建成功，但重新构建的 HTML 与当时部署文件并非字节一致，因此不要将新构建当作原正式包。
验证的测试：`node test/party.mjs`（19组）、`node test/walk.mjs`（228次）、`node test/vehicles.mjs`（六类车辆），均通过；没有声称手机真机、异网联机或全部实景几何已经验收。其他历史测试脚本可能需要独立历史夹具。

## 素材与权利

参见 THIRD_PARTY_NOTICE.md。原项目已有署名和明确的转载授权记录，保存其作者、许可及来源；外站演出仅保留原始网页链接，不随仓库复制、下载或自动播放。
项目本身未擅自指定新的开源许可证，第三方素材分别遵守原许可。非官方个人创作，不代表景区或政府机构。
