import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { OpenCaptcha, OpenCaptchaTrigger } from '@opencaptcha/react'
import type { CaptchaChallengeType, CaptchaSuccessPayload } from '@opencaptcha/react'
import { createMockCaptchaProvider } from '@opencaptcha/mock'

const provider = createMockCaptchaProvider({
  assetsBaseUrl: `${import.meta.env.BASE_URL}gallery`,
})

const types: CaptchaChallengeType[] = [
  'slide',
  'words',
  'icon',
  'sentence',
  'rotate',
  'concat',
  'pow',
]

function Result(props: { verification: string; error: string }) {
  if (props.verification) {
    return <p className="result success">verification · {props.verification}</p>
  }
  if (props.error) return <p className="result error">{props.error}</p>
  return <p className="result" />
}

function TriggerDemo() {
  const [verification, setVerification] = useState('')
  const [error, setError] = useState('')

  return (
    <section className="card trigger-demo">
      <h2>Smart trigger</h2>
      <OpenCaptchaTrigger
        provider={provider}
        assessor={async () => ({ action: 'challenge', type: 'slide' })}
        onSuccess={(payload: CaptchaSuccessPayload) => {
          setVerification(payload.verification)
          setError('')
        }}
        onError={(payload) => {
          setError(payload.message)
          setVerification('')
        }}
      />
      <Result verification={verification} error={error} />
    </section>
  )
}

function TypeCard(props: { type: CaptchaChallengeType }) {
  const [verification, setVerification] = useState('')
  const [error, setError] = useState('')

  return (
    <section className="card">
      <h2>{props.type}</h2>
      <OpenCaptcha
        type={props.type}
        mode="inline"
        provider={provider}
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
      <Result verification={verification} error={error} />
    </section>
  )
}

function App() {
  return (
    <main>
      <h1>OpenCaptcha React</h1>
      <p className="intro">
        React 适配层复用 <code>@opencaptcha/elements</code> 的原生自定义元素：同一套 core
        session、i18n 与协议，只有 props 和事件是 React 风格的。后端使用
        <code>@opencaptcha/mock</code>。
      </p>
      <TriggerDemo />
      <div className="grid">
        {types.map((type) => (
          <TypeCard key={type} type={type} />
        ))}
      </div>
    </main>
  )
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
