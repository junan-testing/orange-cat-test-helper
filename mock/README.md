# 橘猫测试助手 · 本地模拟验收环境（mock）

给浏览器插件「橘猫测试助手」v0.2.0 验收用的本地模拟站点。零依赖，只用 Node 内置模块，不需要 `npm install`。

> 安全：仅本地模拟，账号、数据、JWT 密钥全部为虚构示例。**不要部署到公网**，不要在真实系统复用这里的密码/密钥。

## 启动方法

在项目根目录（`orange-cat-test-helper/`）执行：

```bash
node mock/server.js
```

默认端口 `8080`。端口被占用时换一个：

```bash
PORT=18080 node mock/server.js
```

启动后终端会打印访问地址与验收提示，按 `Ctrl+C` 停止。

## 访问地址与多环境说明

| 地址 | 环境 |
| --- | --- |
| http://test1.localhost:8080/ | test1 环境 |
| http://test2.localhost:8080/ | test2 环境 |
| http://127.0.0.1:8080/ | 本地直连（环境名显示为 host） |
| http://localhost:8080/ | 本地直连（环境名显示为 host） |

- 服务端按请求头 `Host` 区分环境，页面顶部蓝色横幅显著显示**当前环境 + Host + 当前用户 + 登录模式**，避免跨环境/跨账号误认。
- `*.localhost` 在主流系统/浏览器上默认解析到本机回环地址（127.0.0.1），一般**不需要改 hosts 文件**。如果某个环境打不开，先试 `http://127.0.0.1:8080/` 确认服务本身正常，再检查浏览器/系统对 `*.localhost` 的解析（个别代理/VPN 软件可能拦截，可临时关闭或把 `test1.localhost`、`test2.localhost` 加入代理绕过名单）。
- 因为 cookie 与 localStorage 都按域名隔离，`test1.localhost` 与 `test2.localhost` 的登录态互不影响，正好用来验收插件的跨环境账号快照切换。插件一键换账号的域名规则可配 `test*.localhost` 通配同时覆盖两个环境。

## 测试账号

密码统一 `123456`（登录页上也有提示，点「填入」可一键填）。

| 账号 | 密码 | 姓名 | 角色 |
| --- | --- | --- | --- |
| `admin` | `123456` | 管理员 | admin |
| `tester` | `123456` | 测试员 | tester |
| `viewer` | `123456` | 只读用户 | viewer |

## 两种登录模式

登录页可切换，两种模式都登录到同一组账号，区别在登录态存放方式：

### a) cookie 登录（默认）

- `POST /api/login`（`mode: "cookie"`）成功后服务端 `Set-Cookie` 三个 cookie：
  - `session`：**HttpOnly**，服务端 session id；
  - `user`：非 HttpOnly，值为账号名（如 `admin`），页面横幅据此显示当前用户；
  - `login_mode`：非 HttpOnly，值为 `cookie`。
- 前端不存 token；退出登录调 `POST /api/logout` 清除 session 与 cookie。

### b) localStorage token 登录

- `POST /api/login`（`mode: "token"`）成功后接口返回 JWT 形态 token：`header.payload.signature`，payload 含 `sub`（账号）/ `name` / `role` / `env`（登录时的 host）/ `iat` / `exp`，服务端用内置 `crypto` 做 HMAC-SHA256 签名，有效期 1 小时。
- 前端把 token 存入 `localStorage` 的 **`token`** 键，登录成功与首页都会显示 token 过期时间；后续请求带 `Authorization: Bearer <token>`。
- 退出登录会清掉 `localStorage.token`。

## 页面与接口一览

页面（顶部导航互链）：

| 路径 | 用途 |
| --- | --- |
| `/` | 首页：显示环境、当前用户、角色、登录模式；退出登录 |
| `/login` | 账密登录页：三角色账号 + 两种登录模式切换 |
| `/date` | 日期筛选页：起止日期 + 带日期示例数据，按范围筛选 |
| `/json` | JSON 接口页：请求 `/api/items`、`/api/profile` 并格式化展示；含配合插件验证拦截/Mock 的说明 |
| `/table` | 表格页：订单列表大表 + 库存概览小表，验收导出与多表格选择 |
| `/form` | 表单页：注册表单（姓名/手机号/邮箱/身份证号/地址/日期/年龄/下拉/单选/多选/文本域/验证码），验收快速填表单，验证码不应被填；提交只做前端提示 |
| `/admin` | 权限页：请求 `/api/admin` 按结果渲染，admin 显示管理区、tester/viewer 显示无权限、未登录显示未登录提示，验收权限巡检 |
| `/links` | 死链页：正常链接、404 链接、正常图片（内联 SVG data URI）、坏图片、空 alt 图片、无 alt 图片，验收死链检查 |
| `/error` | 错误页：按钮分别触发 JS 报错、未处理 Promise 拒绝、请求不存在接口（失败请求），验收错误收集 |

接口：

| 接口 | 说明 |
| --- | --- |
| `POST /api/login` | body `{username, password, mode}`，`mode` 为 `cookie`（默认）或 `token`；账号密码错返回 401 |
| `POST /api/logout` | 清除服务端 session 并下发过期 cookie |
| `GET /api/items` | 返回示例 JSON 列表，含 `echoHeaders`（服务端实际收到的请求头，验收改头用） |
| `GET /api/profile` | 需登录态，cookie 或 `Authorization: Bearer <token>` 均可；未登录/ token 过期返回 401 |
| `GET /api/admin` | 仅 admin 角色 200；tester/viewer 403；未登录 401。cookie 或 Bearer 均认，验收权限巡检 |
| `GET /api/slow?ms=800` | 延迟 `ms` 毫秒后返回 JSON（`ms` 上限 5000，缺省 800），验收性能速测/请求重放 |
| `GET /api/env-info` | 返回 `{env, host, version: "mock-1", items 数量等}`，两环境只有 env/host 不同；带 CORS 头方便本地跨环境接口对比（真实接口无 CORS 时跨域对比仍受浏览器限制） |

## 验收

逐项验收步骤见同目录 [验收清单.md](./验收清单.md)，覆盖插件全部功能。
