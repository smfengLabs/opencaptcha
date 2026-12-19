---
description: 'OpenCaptcha 后端协议：assess、challenge、answer 与 verify。'
---

# 后端协议

默认 provider 向同源地址发送 JSON，所有接口均为 `POST`。

## 信封

成功：

```json
{ "ok": true, "data": { "verification": "v_..." } }
```

失败：

```json
{ "ok": false, "error": { "code": "captcha.invalid", "message": "..." } }
```

## 四个接口

| 接口                 | 作用                                    |
| -------------------- | --------------------------------------- |
| `/captcha/assess`    | 智能检测，直接通过或下发挑战            |
| `/captcha/challenge` | 取题，返回图片 / 文字 / PoW 数据        |
| `/captcha/answer`    | 提交答案与轨迹，签发一次性 verification |
| `/captcha/verify`    | 业务侧消费 verification                 |

## 题型

| 类型       | 交互                   | 答案字段       |
| ---------- | ---------------------- | -------------- |
| `slide`    | 拖动拼图块到缺口       | `{ x, y }`     |
| `words`    | 按顺序点击目标文字     | `{ points }`   |
| `icon`     | 按顺序点击目标图标     | `{ points }`   |
| `sentence` | 按语序点击组成短语的字 | `{ points }`   |
| `rotate`   | 拖动旋转图片至正位     | `{ angle }`    |
| `concat`   | 左右拖动对齐图片接缝   | `{ offset }`   |
| `pow`      | 无交互，自动完成       | `{ solution }` |

## assess

```json
{ "clientId": "c4f7...", "ts": 1730000000000 }
```

直接通过：

```json
{ "ok": true, "data": { "action": "pass", "verification": "v_9f2c..." } }
```

需要挑战：

```json
{ "ok": true, "data": { "action": "challenge", "type": "slide" } }
```

`verification` 必须是一次性随机值，绑定 `clientId`，建议 TTL 180 秒。

重试或刷新时，客户端会在请求中额外带上 `previousType`（上一次的题型）。后端可以据此返回不同的挑战类型；如果后端只返回 `{ "action": "challenge" }`，客户端也会优先随机选择与 `previousType` 不同的题型。

## challenge

请求：

```json
{ "type": "slide", "clientId": "c4f7...", "ts": 1730000000000 }
```

`slide` 响应：

```json
{
  "ok": true,
  "data": {
    "type": "slide",
    "challengeId": "c_7d1b...",
    "backgroundImage": "/9j/4AAQ...",
    "imageMimeType": "image/jpeg",
    "pieceImage": "iVBORw0KGgo...",
    "pieceY": 96,
    "expiresIn": 120
  }
}
```

所有题型的正确答案只保存在服务端，不要随响应返回。`pow` 响应包含 `salt` 与 `difficulty`，服务端保存难度与 TTL。

## answer

`slide`：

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

`rotate` / `concat` / `pow` 分别提交 `{ angle }`、`{ offset }`、`{ solution }`。

成功：

```json
{ "ok": true, "data": { "verification": "v_a81f..." } }
```

服务端必须校验 challenge 存在、未过期、未使用、`clientId` 一致、坐标在容差内、轨迹合理，然后原子标记已使用并签发 `verification`。

## verify

```json
{ "verification": "v_a81f..." }
```

业务接口应确认未过期、未使用，原子删除或标记已消费，再执行账号密码 / 短信等校验。

## 错误码

| code                      | 含义                           |
| ------------------------- | ------------------------------ |
| `captcha.expired`         | challenge 或 verification 过期 |
| `captcha.invalid`         | 参数错误、答案不匹配、轨迹异常 |
| `captcha.client_mismatch` | `clientId` 不匹配              |
| `captcha.rate_limited`    | 频率限制                       |
| `captcha.misconfigured`   | 服务端不支持该挑战类型         |
| `captcha.unavailable`     | 服务端异常                     |
| `captcha.not_found`       | 接口不存在                     |

可运行的参考实现见仓库中的 `examples/php`。
