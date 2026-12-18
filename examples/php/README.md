# PHP 参考后端

这是一个**最小可运行**的 PHP 后端，用来演示 OpenCaptcha 的完整闭环：智能检测、取题、提交答案、一次性消费。它适合本地联调，不是生产实现。

## 环境

- PHP 8.1+（使用了 `never` 返回类型）
- GD 扩展（`php -m | findstr gd` / `php -m | grep gd`）
- 可写目录 `examples/php/storage/`（首次请求会自动创建）

## 运行

```bash
cd examples/php
php -S 127.0.0.1:8080 -t public public/index.php
```

已在 Windows + PHP 8.5.12 + GD 环境验证：`assess`、`challenge`、`answer`、`verify` 全流程通过；
`verify` 第二次调用返回 `captcha.expired`。

用 curl 验证智能检测：

```bash
curl -X POST http://127.0.0.1:8080/captcha/assess \
  -H "Content-Type: application/json" \
  -d "{\"clientId\":\"demo\",\"ts\":0}"
```

## 前端接入

```ts
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/vue'

const baseURL = 'http://127.0.0.1:8080'
const provider = createHttpProvider({ baseURL })
const assessor = createHttpAssessor({ baseURL })
```

```vue
<OpenCaptchaTrigger :provider="provider" :assessor="assessor" />
```

后端默认允许任意来源，仅用于本地演示。设置 `OPENCAPTCHA_ALLOWED_ORIGIN=https://your-app.example` 可限制为明确来源；生产环境必须配置白名单，并为 `/captcha/verify` 设置 `OPENCAPTCHA_VERIFY_TOKEN` 或做网络隔离。请求体上限为 64 KB。

## 通过已有站点测试（无伪静态）

如果站点根目录是仓库根目录、且 Web 服务器没有配置 `try_files` / rewrite，可以直接使用
`index.php` 的 PATH_INFO：

```text
http://your-site.test/examples/php/public/index.php/captcha/assess
http://your-site.test/examples/php/public/index.php/captcha/challenge
http://your-site.test/examples/php/public/index.php/captcha/answer
```

前端把 `baseURL` 指到 `index.php` 即可，provider 会拼上 `/captcha/...`：

```ts
const baseURL = 'http://your-site.test/examples/php/public/index.php'
```

playground 支持用环境变量指定真实后端：

```bash
# bash
VITE_CAPTCHA_API_BASE=http://your-site.test/examples/php/public/index.php pnpm dev
```

```powershell
# PowerShell
$env:VITE_CAPTCHA_API_BASE='http://your-site.test/examples/php/public/index.php'; pnpm dev
```

不设置该变量时 playground 使用本地 Mock。该 PHP 示例只实现 `slide`，选择 `words`、`icon`、`sentence`、`rotate`、`concat`、`pow` 会返回
`captcha.misconfigured`，前端会提示“验证码服务配置异常”，这是预期行为。

## 接口

| 接口                 | 行为                                                            |
| -------------------- | --------------------------------------------------------------- |
| `/captcha/assess`    | 约 50% 直接返回 `verification`，其余返回 `slide` 挑战           |
| `/captcha/challenge` | 只支持 `slide`；GD 生成背景、拼图条、1 个假缺口                 |
| `/captcha/answer`    | 校验 challengeId、clientId、坐标、轨迹；成功后签发 verification |
| `/captcha/verify`    | 消费 verification，演示业务侧一次性校验                         |

字段、错误码与时序见[根 README 的后端协议章节](../../README.md#后端协议)。

## 存储

challenge 与 verification 保存在 `storage/data.json`，使用 `flock` 做进程内互斥。并发请求、重启、多实例都不适合这种方案；生产请换成 Redis / 数据库，并使用原子消费。

## 已知简化

- 拼图块是矩形切片，不是前端 Mock 的凸耳造型；协议一致，只是视觉简化。
- 只实现 `slide`；`words` / `icon` / `sentence` 需要文字与图标坐标及顺序校验，`rotate` / `concat` 需要把旋转角或接缝偏移烘焙进图片，`pow` 需要 SHA-256 校验。
- 智能检测固定 50% 通过，没有接任何风险信号。
- 没有限流、失败锁定。
- 背景是随机渐变 + 圆形，没有图片池。
- `Access-Control-Allow-Origin: *` 只适合本地。

## 上线前替换

- [ ] Redis / 数据库存储，原子消费
- [ ] `/captcha/challenge`、`/captcha/answer`、`/captcha/assess` 限流
- [ ] 失败次数锁定
- [ ] 真实图片池 + 拼图块形状
- [ ] 轨迹评分（速度曲线、停顿、瞬移）
- [ ] 文字点选支持
- [ ] CORS 白名单
- [ ] 监控与日志脱敏
