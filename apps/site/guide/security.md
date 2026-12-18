---
description: 'OpenCaptcha 安全模型：TTL、一次性票据、限流与轨迹。'
---

# 安全模型

浏览器验证码只能提高攻击成本，不能作为安全边界。有能力的脚本可以直接识别图片或重放请求，因此真正重要的是服务端如何签发、存储和消费票据。

## 必须由服务端保证

- `challengeId` 与 `verification` 短时效、一次性。
- challenge 绑定 `clientId`、挑战类型和答案。
- `verification` 在登录 / 注册接口中只能消费一次。
- 对 `/captcha/assess`、`/captcha/challenge`、`/captcha/answer` 按 IP 与账号限流。
- 校验拖动轨迹，拒绝瞬移、匀速等机器特征。
- 不要把答案放进 `/captcha/challenge` 的响应或日志。

## 生产实现建议

- challenge 与 verification 放在共享存储（Redis / KV / 数据库），不能只存在单机内存。
- 「读取 → 判断 → 删除」必须原子，防止并发重复消费。
- challenge TTL 建议 120 秒，verification TTL 建议 180 秒。
- 对取题、提交答案、智能检测和业务验证分别限流。
- 日志与监控标签中不出现答案或完整 `challengeId`。

## 智能风控 + PoW

OpenCaptcha 的 `assess` 可以先做风险评分：环境、访问频率、行为历史、IP / 账号画像等。风险低直接发放 `verification`，风险高才下发挑战。

`pow` 是另一层成本：服务端下发 `salt` 与难度，客户端计算满足前导零的 SHA-256 nonce。它不能替代业务风控，但能显著抬高批量脚本的算力成本，并且不需要图片素材。

## 边缘部署

Cloudflare Workers 没有 DOM / Canvas。生产实现建议：

- 图片挑战在构建时预生成，存 R2 / KV，Worker 只负责选择与校验。
- PoW 可以完全无状态：HMAC 签名 `salt + difficulty + expiry`，无需存储。
- challenge / verification 用 KV 或 Durable Objects 做 TTL 与原子消费。
- 对公开演示接口单独限流，不要复用生产命名空间。

## 传输、CSP 与 CORS

- 页面与 `/captcha/*` 都必须使用 HTTPS。PoW 依赖 `crypto.subtle`，浏览器只在安全上下文中提供。
- 配置严格的 Content-Security-Policy。客户端用 `data:` URL 展示图片，因此 `img-src` 必须允许 `data:`；`@opencaptcha/vue` 提供独立样式文件，`@opencaptcha/elements` 会向 shadow root 注入样式，可能需要 `style-src` 权限。
- 生产接口不要使用 `Access-Control-Allow-Origin: *`（尤其是需要携带凭证时）。使用明确的来源白名单，并设置 `Vary: Origin`。
- `createHttpProvider` 默认以 `credentials: "same-origin"` 发送 JSON；跨域 API 需要显式配置 `credentials`。
- 如果业务接口依赖 Cookie 鉴权，最终验证请求要防止 CSRF（SameSite Cookie 或 CSRF Token）。把 `verification` 当作 bearer token：不写日志、不复用、只在服务端消费。
- 限制请求体大小并校验 `Content-Type`。`/captcha/verify` 只允许服务端调用，增加鉴权或网络隔离。

## 隐私与浏览器支持

- `clientId` 存在 `sessionStorage`，只用于风险关联，不是身份凭证，不能当作安全边界。
- 明确是否保存 IP 或行为特征，设置保留期限，并写入隐私政策。
- 建议支持现代常青浏览器。`pow` 依赖 Web Crypto 和安全上下文；不支持时会回退到其他题型。
- 服务端要再次校验 `challengeId`、`verification`、图片 MIME 类型与载荷大小，不要信任客户端回传值。
