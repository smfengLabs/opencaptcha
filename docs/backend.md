# 后端实现清单

本文按“从零实现”到“可以上线”的顺序列出后端需要做的事。协议细节见 [protocol.md](protocol.md)。

## 1. 最小闭环

1. `/captcha/challenge` 生成背景图、拼图块、真实坐标、假缺口，写入 `challengeId` 与 TTL。
2. `/captcha/answer` 校验 `challengeId`、`clientId`、坐标、轨迹，通过后签发一次性 `verification`。
3. 业务接口校验 `verification`，确认未消费后原子消费。
4. `/captcha/assess` 可选；不做智能检测时，前端使用显式 `slide` / `words` 即可。

## 2. 存储模型

推荐 Redis，单机示例可以用数据库或 JSON 文件。

### challenge

| 字段          | 说明                                |
| ------------- | ----------------------------------- |
| `challengeId` | 随机值，至少 128 bit                |
| `type`        | `slide` / `words`                   |
| `answer`      | 真实答案（滑动坐标 / 文字目标坐标） |
| `clientId`    | 绑定的会话 ID                       |
| `createdAt`   | 创建时间                            |
| `expiresAt`   | TTL，建议 120 秒                    |
| `verified`    | 是否已通过 `/captcha/answer`        |
| `attempts`    | 失败次数，用于锁定                  |

### verification

| 字段           | 说明                             |
| -------------- | -------------------------------- |
| `verification` | 随机值，`v_` 前缀 + 至少 128 bit |
| `clientId`     | 绑定的会话 ID                    |
| `challengeId`  | 可选，关联的 challenge           |
| `expiresAt`    | TTL，建议 180 秒                 |
| `consumed`     | 消费后删除                       |

### 原子消费

“读取 → 判断 → 删除”必须是一个原子操作，否则并发请求可以重复使用同一个票据：

- Redis：Lua 脚本或 `GETDEL` + 先验证；
- 数据库：`SELECT ... FOR UPDATE` 或带条件的 `DELETE ... WHERE consumed = 0`，检查影响行数；
- 文件：`flock(LOCK_EX)`（示例实现使用这种方式）。

## 3. 接口实现要点

### `/captcha/challenge`

- 只接受 `slide` / `words`，其他类型返回 `captcha.misconfigured`。
- 校验 `clientId` 非空，否则返回 `captcha.invalid`。
- 每次请求都生成新的 `challengeId`；已发放的 `challengeId` 不允许复用。
- 真实坐标随机，但不要贴边；建议留出拼图块宽度 + 20px 的边距。
- 假缺口与真实缺口保持足够距离（示例：Y 方向至少 80px，X 方向至少一个拼图块宽度）。
- 背景图随机；生产环境准备足够的图片池，避免同一张图反复出现。
- 响应中绝不能包含真实 X 坐标、目标文字坐标、轨迹判定结果。
- `pieceY` 可以暴露，因为拼图块需要对齐；真实 X 坐标必须保密。

### `/captcha/answer`

- `challengeId` 不存在 / 过期 / 已使用统一返回 `captcha.expired`，避免泄露状态。
- `clientId` 不匹配返回 `captcha.client_mismatch`。
- 坐标容差按图片宽度调整。示例 620px 宽使用 X ±8px、Y ±2px；移动端缩放后仍按原图坐标比较。
- 文字点选：目标顺序必须一致；每个点击点与对应目标框的距离都要在容差内；点错一个即失败。
- 轨迹为空、点数过少、时间不单调、瞬移、末点与答案不一致都拒绝。
- 失败时递增失败计数；超过阈值锁定一段时间（例如 5 次失败锁定 5 分钟）。
- 成功后生成一次性 `verification`，绑定 `clientId`，TTL 180 秒。

### `/captcha/assess`

- 通过时生成一次性 `verification`，TTL 180 秒，绑定 `clientId`。
- 不确定时返回 `challenge`，不要为了“体验好”而放宽。
- 判定信号建议：IP 信誉、账号注册时长、近期失败次数、请求频率、UA / 环境异常、是否无头浏览器。不要只依赖前端上报。
- assess 也要限流，否则会被用来刷 `verification`。

### `/captcha/verify`（示例）

实际项目应把逻辑放进登录 / 注册接口：

1. 读取 `verification`；
2. 确认未过期、未消费；
3. 原子消费；
4. 再执行账号密码 / 短信验证码等业务校验。

注意顺序：先消费验证码，再校验账号密码，失败时票据也已经作废；如果希望失败可重试，需要在业务失败时回滚票据或允许同一票据在短时间内重试，但这会降低安全性，需自行权衡。

## 4. 图片生成

- 尺寸：推荐 620×310（2:1），前端默认按 380×190 显示。
- 背景：程序化渐变 / 几何图形 / 无版权图片均可；不要使用带文字、人脸、车牌、品牌 Logo 的图片。
- 拼图块：PNG 透明背景，高度与原图一致；前端按整条图渲染并随滑块移动。
- 真实缺口与假缺口：在背景上挖洞并描边；假缺口数量由服务端决定，建议 1 个。
- 文字点选：随机字体、字号、颜色、旋转、缩放、倾斜；目标字与干扰字混排；不要有明显硬描边，柔光晕即可。
- 不要返回“拼图块在原图中的 X 坐标”。

## 5. 限流与防刷

至少按以下维度限流：

- IP：`/captcha/challenge`、`/captcha/answer`、`/captcha/assess`；
- `clientId`：防止同一会话无限取题；
- 账号 / 手机号：登录、注册、短信接口；
- challenge 失败次数：同一 challenge 连续失败后直接作废。

建议策略：

| 接口                 | 限制示例                              |
| -------------------- | ------------------------------------- |
| `/captcha/challenge` | 每 IP 每分钟 30 次                    |
| `/captcha/answer`    | 每 challenge 5 次，每 IP 每分钟 30 次 |
| `/captcha/assess`    | 每 IP 每分钟 30 次                    |
| 业务验证             | 每账号每分钟 5 次                     |

限流返回 `captcha.rate_limited`，前端会提示“尝试次数过多”。

## 6. 横向扩展

- challenge 与 verification 必须放在共享存储（Redis / 数据库），不能只存在单机内存。
- 图片生成可以放在请求线程，也可以异步预生成；注意 CPU 成本。
- 多实例部署时，所有实例的 TTL、容差、错误码必须一致。
- 记录指标：取题量、通过率、失败原因、assess 通过率、平均耗时、限流次数。

## 7. 测试清单

- [ ] challenge 过期后 answer 返回 `captcha.expired`
- [ ] challenge 已使用后再次 answer 失败
- [ ] `clientId` 不匹配返回 `captcha.client_mismatch`
- [ ] 坐标在容差内通过，超出容差失败
- [ ] 轨迹为空 / 点数不足 / 瞬移 / 时间倒序失败
- [ ] 文字点选顺序错误失败
- [ ] `verification` 只能消费一次
- [ ] assess 签发的 `verification` 只能消费一次
- [ ] 并发消费同一票据只有一个成功
- [ ] 限流生效
- [ ] 响应中不含答案
- [ ] 日志中不含答案

## 8. PHP 参考实现

`examples/php` 是一个最小闭环，覆盖取题、校验、轨迹检查、一次性消费与 assess。它使用 JSON 文件 + `flock`，适合本地联调，不适合生产。运行方式见 [examples/php/README.md](../examples/php/README.md)。
