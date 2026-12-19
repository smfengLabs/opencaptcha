# 纯 HTML 示例

不需要 Node、Vite 或任何构建步骤，直接引入 CDN 脚本即可。

| 文件         | 用途                                                       |
| ------------ | ---------------------------------------------------------- |
| `index.html` | 生产用法：同源后端，默认请求 `/captcha/*`                  |
| `demo.html`  | 免后端演示：额外引入 `@opencaptcha/mock`，七种题型都能互动 |

文档站也托管了同一份演示：https://oc.fastllm.cc/plain-demo.html

## 本地打开

直接双击 HTML 文件即可（需要联网加载 CDN），或起一个静态服务器：

```bash
npx serve .
# 或者
python -m http.server 8080
```

## 换成真实后端

`demo.html` 里的 mock 只用于演示。生产页面请参考 `index.html`：

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.3.5/dist/opencaptcha-elements.min.js"></script>
<oc-captcha type="slide" width="360" height="300"></oc-captcha>
```

如果后端不在同源，用 `OpenCaptcha.createHttpProvider({ baseURL })` 指定地址。

CDN 版本号请固定，升级时同步修改；`pnpm build:cdn` 会输出每个浏览器 bundle 的 SRI `integrity`，示例已加上 `integrity` 与 `crossorigin="anonymous"`。
