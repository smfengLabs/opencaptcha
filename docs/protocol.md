# 协议

OpenCaptcha 使用自己的 JSON over HTTP 协议，不依赖任何第三方验证码服务的字段或实现。所有接口均为 `POST`，请求体为 JSON，响应体使用统一信封。

## 通用约定

- `Content-Type: application/json; charset=UTF-8`。
- 成功：

  ```json
  { "ok": true, "data": { ... } }
  ```

- 失败：

  ```json
  {
    "ok": false,
    "error": { "code": "captcha.invalid", "message": "..." }
  }
  ```

- `clientId` 是浏览器会话级随机 ID，由 `readCaptchaClientId()` 生成并保存在 `sessionStorage`。它不是浏览器指纹，后端只应把它当作会话关联键。
- 时间戳 `ts` 为毫秒级 Unix 时间。
- 响应禁止缓存：`Cache-Control: no-store`。
- HTTP 状态码可以正常返回 200，也可以对参数错误 / 限流 / 服务异常返回 4xx / 5xx；客户端会同时检查 HTTP 状态与 `ok`。

### 错误码

| code                      | 含义                                    | 前端提示         |
| ------------------------- | --------------------------------------- | ---------------- |
| `captcha.expired`         | challenge 或 verification 过期 / 已使用 | 验证码已过期     |
| `captcha.invalid`         | 参数错误、答案不匹配、轨迹异常          | 验证失败，请重试 |
| `captcha.client_mismatch` | `clientId` 与 challenge 不匹配          | 验证失败，请重试 |
| `captcha.rate_limited`    | 频率限制                                | 尝试次数过多     |
| `captcha.misconfigured`   | 服务端不支持该挑战类型                  | 服务配置异常     |
| `captcha.unavailable`     | 服务端异常                              | 验证码服务不可用 |
| `captcha.not_found`       | 接口不存在                              | 验证码服务不可用 |

客户端只对部分错误码做本地化，其他错误统一显示“验证失败，请重试”。`message` 用于服务端排查，不要包含答案。

## 1. 智能检测 `/captcha/assess`

请求：

```json
{ "clientId": "c4f7...", "ts": 1730000000000 }
```

直接通过：

```json
{
  "ok": true,
  "data": { "action": "pass", "verification": "v_9f2c..." }
}
```

`verification` 必须是服务端生成的一次性随机值，绑定 `clientId`，建议 TTL 180 秒。前端会把它原样交给业务接口消费。

需要挑战：

```json
{
  "ok": true,
  "data": { "action": "challenge", "type": "slide" }
}
```

`type` 可以是 `slide` / `words`，也可以省略；省略时前端会随机选择。服务端返回的 `type` 优先。

> 智能检测的判定逻辑完全由服务端决定：IP 信誉、账号历史、请求频率、UA / 环境信号等。没有把握时返回 `challenge` 更安全。

## 2. 取题 `/captcha/challenge`

请求：

```json
{ "type": "slide", "clientId": "c4f7...", "ts": 1730000000000 }
```

### 滑动拼图 `slide`

```json
{
  "ok": true,
  "data": {
    "type": "slide",
    "challengeId": "c_7d1b...",
    "backgroundImage": "/9j/4AAQSkZJRg...",
    "imageMimeType": "image/jpeg",
    "pieceImage": "iVBORw0KGgo...",
    "pieceY": 96,
    "expiresIn": 120
  }
}
```

- `backgroundImage`：Base64 图片字节，或完整 `data:` URL。建议 620×310。
- `imageMimeType`：背景 MIME，例如 `image/jpeg`。
- `pieceImage`：Base64 PNG，带透明通道；高度与背景一致，宽度为拼图块宽度加少量边距。
- `pieceY`：真实缺口的 Y 坐标（原图像素）。推荐返回；省略时前端提交 `y = 5`，服务端应把缺口固定在顶部。
- 假缺口数量由服务端决定；不要返回真实 X 坐标，也不要在 `challengeId` 中编码答案。

### 文字点选 `words`

```json
{
  "ok": true,
  "data": {
    "type": "words",
    "challengeId": "c_7d1b...",
    "backgroundImage": "/9j/4AAQSkZJRg...",
    "imageMimeType": "image/jpeg",
    "words": ["水", "光", "夏"],
    "expiresIn": 120
  }
}
```

- `words` 是按**要求点击顺序**排列的目标文字，长度即目标数量。
- 前端每点击一次记录一个原图坐标，点满 `words.length` 次后自动提交。
- 干扰字不应出现在 `words` 中；目标坐标与干扰字坐标都不要返回。

## 3. 提交答案 `/captcha/answer`

请求（滑动）：

```json
{
  "type": "slide",
  "challengeId": "c_7d1b...",
  "clientId": "c4f7...",
  "answer": { "x": 312, "y": 96 },
  "track": [
    { "x": 0, "y": 23, "t": 0 },
    { "x": 8, "y": 24, "t": 32 }
  ],
  "ts": 1730000000000
}
```

请求（文字点选）：

```json
{
  "type": "words",
  "challengeId": "c_7d1b...",
  "clientId": "c4f7...",
  "answer": {
    "points": [
      { "x": 120, "y": 80 },
      { "x": 320, "y": 150 },
      { "x": 500, "y": 90 }
    ]
  },
  "track": [],
  "ts": 1730000000000
}
```

- `answer`：滑动为 `{ x, y }`；文字点选为 `{ points: [{ x, y }, ...] }`，顺序与点击顺序一致。
- `track`：仅滑动拼图使用。元素为 `{ x, y, t }`：`x` 为原图像素坐标，`y` 为相对滑块条的坐标，`t` 为拖动开始后的毫秒数。
- 文字点选传空数组。

成功：

```json
{
  "ok": true,
  "data": { "verification": "v_a81f..." }
}
```

`verification` 是服务端生成的一次性票据，建议 TTL 180 秒，并绑定 `clientId`。前端会把它交给业务接口消费。

服务端必须：

1. 校验 `challengeId` 存在、未过期、未使用；
2. 校验 `clientId` 与 challenge 绑定一致；
3. 校验坐标容差（示例：X ±8px，Y ±2px，按图片宽度调整）；
4. 校验轨迹；
5. 原子地标记 challenge 已使用，并生成一次性 `verification`。

### 轨迹检查建议

- 点数过少（例如 < 6）直接拒绝；
- 总时长过短（< 200ms）或过长（> 30s）拒绝；
- 时间戳必须单调不减；
- `x` 不能明显回退，单步位移不能过大（瞬移）；
- 末点 `x` 应与提交的 `answer.x` 接近；
- 进阶：检查速度曲线、停顿、抖动、起始加速度；不要只判断“像人”，要结合失败率与限流。

## 4. 业务校验 `/captcha/verify`

这一步不是验证码组件的强制接口，而是登录 / 注册 / 发帖等业务接口的一部分。请求：

```json
{ "verification": "v_a81f..." }
```

服务端应：

1. 查找 `verification`，确认未过期、未消费；
2. 确认 `clientId` 与当前会话一致（如果业务接口能拿到）；
3. 原子删除 / 标记已消费；
4. 业务校验通过后才放行。

`examples/php/public/index.php` 提供了 `/captcha/verify` 作为演示；实际项目应把这段逻辑放进自己的登录 / 注册接口，而不是额外暴露一个通用验证接口。

## 5. 时序

```text
浏览器                         后端
  |  POST /captcha/assess        |
  | ---------------------------> |
  |  pass + verification         |
  | <--------------------------- |
  |  或 challenge + type         |
  | <--------------------------- |
  |                              |
  |  POST /captcha/challenge     |
  | ---------------------------> |
  |  图片 + challengeId          |
  | <--------------------------- |
  |                              |
  |  POST /captcha/answer        |
  | ---------------------------> |
  |  verification                |
  | <--------------------------- |
  |                              |
  |  登录 / 注册 + verification  |
  | ---------------------------> |
  |  消费 verification           |
```

## 6. 与旧版 / 第三方协议的区别

- OpenCaptcha 使用自己的信封与字段名，不沿用任何第三方验证码服务的字段。
- 答案由服务端在 `/captcha/answer` 校验后签发 `verification`，前端不再拼接答案，也不需要在浏览器里做加密。
- 如果已有旧的第三方验证码服务端，可以单独写一个 provider 适配层把双方字段互转；核心包不内置该适配，也不绑定任何第三方协议。
