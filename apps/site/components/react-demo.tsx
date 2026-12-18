import { useState } from 'react'
import type { CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { withBase } from 'vitepress'
import { OpenCaptcha, OpenCaptchaTrigger } from '@opencaptcha/react'
import type { CaptchaChallengeType, CaptchaSuccessPayload } from '@opencaptcha/react'
import { createMockCaptchaProvider } from '@opencaptcha/mock'

const provider = createMockCaptchaProvider({ assetsBaseUrl: withBase('/gallery') })

type DemoType = Exclude<CaptchaChallengeType, 'smart'>

const types: DemoType[] = ['slide', 'words', 'icon', 'sentence', 'rotate', 'concat', 'pow']

const labels: Record<CaptchaChallengeType, { zh: string; en: string }> = {
  smart: { zh: '智能', en: 'Smart' },
  slide: { zh: '滑动拼图', en: 'Slide' },
  words: { zh: '文字点选', en: 'Words' },
  icon: { zh: '图标点选', en: 'Icons' },
  sentence: { zh: '语序点选', en: 'Sentence' },
  rotate: { zh: '旋转校准', en: 'Rotate' },
  concat: { zh: '滑动还原', en: 'Align' },
  pow: { zh: 'PoW', en: 'PoW' },
}

const stageStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  padding: '24px 16px',
  border: '1px solid var(--vp-c-divider)',
  borderRadius: 14,
  background: 'var(--vp-c-bg-soft)',
}

const panelStyle: CSSProperties = {
  marginTop: 20,
  padding: '16px 18px',
  border: '1px solid var(--vp-c-divider)',
  borderRadius: 14,
}

function ReactDemoApp(props: { lang: 'zh' | 'en' }) {
  const [activeType, setActiveType] = useState<DemoType>('slide')
  const [verification, setVerification] = useState('')
  const [error, setError] = useState('')
  const [triggerResult, setTriggerResult] = useState('')

  const copy =
    props.lang === 'zh'
      ? {
          trigger: '智能触发按钮',
          triggerNote: '点击按钮，组件先评估风险，再决定是否弹出题型。',
        }
      : {
          trigger: 'Smart trigger',
          triggerNote: 'Click to assess silently before a challenge is shown.',
        }

  return (
    <div>
      <div className="oc-demo-tabs">
        {types.map((type) => (
          <button
            key={type}
            type="button"
            className={`oc-demo-tab${type === activeType ? ' is-active' : ''}`}
            onClick={() => {
              setActiveType(type)
              setVerification('')
              setError('')
            }}
          >
            {labels[type][props.lang]}
          </button>
        ))}
      </div>

      <div style={stageStyle}>
        <OpenCaptcha
          key={activeType}
          type={activeType}
          mode="inline"
          provider={provider}
          locale={props.lang === 'zh' ? 'zh-CN' : 'en-US'}
          width={360}
          height={300}
          barHeight={48}
          onSuccess={(payload: CaptchaSuccessPayload) => {
            setVerification(payload.verification)
            setError('')
          }}
          onError={(payload) => {
            setError(payload.message)
            setVerification('')
          }}
        />
      </div>

      {verification && (
        <div className="oc-demo-result is-success">verification · {verification}</div>
      )}
      {error && <div className="oc-demo-result is-error">{error}</div>}

      <div style={panelStyle}>
        <strong>{copy.trigger}</strong>
        <p style={{ margin: '6px 0 14px', color: 'var(--vp-c-text-2)', fontSize: 13 }}>
          {copy.triggerNote}
        </p>
        <div style={{ maxWidth: 288 }}>
          <OpenCaptchaTrigger
            provider={provider}
            locale={props.lang === 'zh' ? 'zh-CN' : 'en-US'}
            assessor={async () => ({ action: 'challenge', type: activeType })}
            onSuccess={(payload: CaptchaSuccessPayload) => setTriggerResult(payload.verification)}
          />
        </div>
        {triggerResult && (
          <div className="oc-demo-result is-success">verification · {triggerResult}</div>
        )}
      </div>
    </div>
  )
}

export function mountReactDemo(container: HTMLElement, lang: 'zh' | 'en'): () => void {
  const root = createRoot(container)
  root.render(<ReactDemoApp lang={lang} />)
  return () => root.unmount()
}
