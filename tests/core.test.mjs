import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CaptchaError,
  createCaptchaI18n,
  createCaptchaSession,
  createHttpAssessor,
  createHttpProvider,
  getChallengeDescriptor,
  listChallengeTypes,
  randomChallengeType,
  registerCaptchaLocale,
  registerChallenge,
} from '../packages/core/dist/index.js'
import {
  backgroundUrl,
  getBackground,
  iconUrl,
  listBackgrounds,
  listIcons,
  randomBackground,
  randomIcons,
} from '../packages/assets/dist/index.js'
import {
  backgroundPath as backgroundPathNode,
  iconPath as iconPathNode,
} from '../packages/assets/dist/node.js'

const slideChallenge = () => ({
  type: 'slide',
  challengeId: 'c1',
  backgroundImage: '',
  imageMimeType: 'image/jpeg',
  pieceImage: '',
  pieceY: 5,
  expiresIn: 120,
})

function makeSession(overrides = {}) {
  const events = []
  const provider = overrides.provider ?? {
    challenge: async () => slideChallenge(),
    answer: async () => ({ verification: 'v-answer' }),
  }
  const assessor = overrides.assessor ?? (async () => ({ action: 'challenge', type: 'slide' }))

  const session = createCaptchaSession({
    getProvider: () => provider,
    getAssessor: () => assessor,
    getMode: () => overrides.mode ?? 'smart',
    clientId: 'client-1',
    t: (key) => key,
    autoCloseMs: 0,
    retryDelayMs: 0,
    now: () => 1000,
  })

  session.on('success', (payload) => events.push(['success', payload]))
  session.on('error', (payload) => events.push(['error', payload]))
  session.on('ready', () => events.push(['ready']))
  session.on('close', () => events.push(['close']))
  return { session, events }
}

test('i18n: locale, fallback, params and instance isolation', () => {
  const a = createCaptchaI18n({ locale: 'en-US' })
  const b = createCaptchaI18n({ locale: 'zh-CN' })

  assert.equal(a.t('captcha.success'), 'Verified')
  assert.equal(b.t('captcha.success'), '验证通过')

  a.setLocale('zh-CN')
  assert.equal(a.t('captcha.success'), '验证通过')
  assert.equal(b.t('captcha.success'), '验证通过')

  const fallback = createCaptchaI18n({ locale: 'xx-XX', fallback: ['en-US'] })
  assert.equal(fallback.t('captcha.success'), 'Verified')

  assert.equal(b.t('captcha.wordsPrompt', { words: 'A B' }), '请依次点击 A B')

  registerCaptchaLocale('ja-JP', { 'captcha.success': '認証済み' })
  a.setLocale('ja-JP')
  assert.equal(a.t('captcha.success'), '認証済み')
  assert.equal(b.t('captcha.success'), '验证通过')
})

test('challenge registry accepts new types at runtime', () => {
  const types = listChallengeTypes()
  assert.ok(types.includes('slide'))
  assert.ok(types.includes('rotate'))
  assert.ok(types.includes('pow'))

  registerChallenge({
    type: 'text',
    board: 'text',
    needsTrack: false,
    interactive: true,
    answerSchema: 'solution',
    titleKey: 'captcha.textTitle',
  })

  assert.equal(getChallengeDescriptor('text')?.board, 'text')
  assert.ok(listChallengeTypes().includes('text'))
  assert.equal(randomChallengeType(['text']), 'text')
  assert.equal(randomChallengeType(['slide', 'words'], 'slide'), 'words')
  assert.equal(randomChallengeType(['words'], 'words'), 'words')
})

test('session: smart assess can pass without a challenge', async () => {
  const { session, events } = makeSession({
    assessor: async () => ({ action: 'pass', verification: 'v-pass' }),
  })

  await session.refresh()

  assert.equal(session.getState().phase, 'success')
  assert.equal(session.getState().verification, 'v-pass')
  assert.deepEqual(events[0], ['success', { verification: 'v-pass', trackPoints: 0 }])
  session.destroy()
})

test('session: challenge then answer', async () => {
  const { session, events } = makeSession()

  await session.refresh()
  assert.equal(session.getState().phase, 'board')
  assert.equal(session.getState().challenge.challengeId, 'c1')

  session.markReady()
  assert.equal(session.getState().boardReady, true)
  assert.ok(events.some(([name]) => name === 'ready'))

  await session.submit({ answer: { x: 1, y: 2 }, track: [], trackPoints: 1 })

  assert.equal(session.getState().phase, 'success')
  assert.equal(session.getState().verification, 'v-answer')
  assert.ok(events.some(([name]) => name === 'success'))
  session.destroy()
})

test('session: wrong answer becomes a retryable failure', async () => {
  const provider = {
    challenge: async () => slideChallenge(),
    answer: async () => {
      throw new CaptchaError('captcha.invalid', 'nope')
    },
  }
  const { session, events } = makeSession({ provider })

  await session.refresh()
  session.markReady()
  await session.submit({ answer: { x: 1, y: 2 }, track: [], trackPoints: 1 })

  assert.equal(session.getState().phase, 'fail')
  assert.equal(session.getState().error, 'captcha.failed')
  assert.ok(events.some(([name]) => name === 'error'))
  session.destroy()
})

test('session: renderer error falls back to the status panel', () => {
  const { session, events } = makeSession()

  session.setRendererError('boom')

  assert.equal(session.getState().phase, 'fail')
  assert.equal(session.getState().boardReady, false)
  assert.deepEqual(events.at(-1), ['error', { message: 'boom' }])
  session.destroy()
})

test('session: explicit mode skips assess', async () => {
  let assessCalls = 0
  const { session } = makeSession({
    mode: 'slide',
    assessor: async () => {
      assessCalls += 1
      return { action: 'pass', verification: 'x' }
    },
  })

  await session.refresh()

  assert.equal(assessCalls, 0)
  assert.equal(session.getState().resolvedType, 'slide')
  session.destroy()
})

test('session: smart retry rotates challenge type and passes previousType', async () => {
  const requested = []
  const assessInputs = []
  const provider = {
    challenge: async ({ type }) => {
      requested.push(type)
      return {
        type,
        challengeId: `c-${requested.length}`,
        expiresIn: 120,
      }
    },
    answer: async () => ({ verification: 'v' }),
  }
  const { session } = makeSession({
    provider,
    assessor: async (input) => {
      assessInputs.push(input)
      return { action: 'challenge' }
    },
  })

  await session.refresh()
  await session.refresh()

  assert.equal(requested.length, 2)
  assert.notEqual(requested[0], requested[1])
  assert.equal(assessInputs[0].previousType, undefined)
  assert.equal(assessInputs[1].previousType, requested[0])

  session.destroy()
})

test('session: smart preset type skips the first assess and retries via assessor', async () => {
  const requested = []
  const assessInputs = []
  const provider = {
    challenge: async ({ type }) => {
      requested.push(type)
      return { type, challengeId: `c-${requested.length}`, expiresIn: 120 }
    },
    answer: async () => ({ verification: 'v' }),
  }
  const { session } = makeSession({
    provider,
    assessor: async (input) => {
      assessInputs.push(input)
      return { action: 'challenge' }
    },
  })

  await session.refresh('rotate')
  assert.deepEqual(requested, ['rotate'])
  assert.equal(assessInputs.length, 0)

  await session.refresh()
  assert.equal(assessInputs.length, 1)
  assert.equal(assessInputs[0].previousType, 'rotate')

  session.destroy()
})

test('session: execute resolves after smart pass', async () => {
  const { session } = makeSession({
    assessor: async () => ({ action: 'pass', verification: 'v-exec' }),
  })

  const payload = await session.execute()
  assert.deepEqual(payload, { verification: 'v-exec', trackPoints: 0 })
  session.destroy()
})

test('session: execute rejects when closed before completion', async () => {
  const { session } = makeSession({
    assessor: async () => new Promise(() => {}),
  })

  const pending = session.execute()
  session.close()
  await assert.rejects(
    pending,
    (error) => error instanceof CaptchaError && error.code === 'captcha.cancelled',
  )
  session.destroy()
})

test('session: execute resolves after challenge answer', async () => {
  const { session } = makeSession({
    assessor: async () => ({ action: 'challenge', type: 'slide' }),
  })

  const pending = session.execute()
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.equal(session.getState().phase, 'board')

  session.markReady()
  await session.submit({ answer: { x: 1, y: 2 }, track: [], trackPoints: 1 })
  const payload = await pending
  assert.deepEqual(payload, { verification: 'v-answer', trackPoints: 1 })
  session.destroy()
})

test('session: closing during answer ignores late response', async () => {
  let resolveAnswer
  const provider = {
    challenge: async () => slideChallenge(),
    answer: () =>
      new Promise((resolve) => {
        resolveAnswer = resolve
      }),
  }
  const { session, events } = makeSession({ provider, mode: 'slide' })

  await session.refresh()
  session.markReady()
  const pending = session.submit({ answer: { x: 1, y: 2 }, track: [], trackPoints: 1 })
  session.close()
  resolveAnswer({ verification: 'late-token' })
  await pending

  assert.equal(session.getState().phase, 'closed')
  assert.equal(
    events.some(([name]) => name === 'success'),
    false,
  )
  session.destroy()
})

test('session: assessor pass without verification fails safely', async () => {
  const { session, events } = makeSession({
    assessor: async () => ({ action: 'pass' }),
  })

  await session.refresh()

  assert.equal(session.getState().phase, 'fail')
  assert.ok(events.some(([name]) => name === 'error'))
  session.destroy()
})

test('http provider: validates envelope, challenge shape and timeout', async () => {
  const valid = {
    type: 'slide',
    challengeId: 'c1',
    backgroundImage: 'aGVsbG8=',
    imageMimeType: 'image/jpeg',
    pieceImage: 'aGVsbG8=',
    expiresIn: 60,
  }
  const provider = createHttpProvider({
    baseURL: 'https://api.example.com/',
    fetch: async () => new Response(JSON.stringify({ ok: true, data: valid }), { status: 200 }),
  })
  const challenge = await provider.challenge({ type: 'slide', clientId: 'c', ts: 1 })
  assert.equal(challenge.challengeId, 'c1')

  const badProvider = createHttpProvider({
    fetch: async () =>
      new Response(
        JSON.stringify({ ok: true, data: { type: 'slide', challengeId: 'x', expiresIn: 1 } }),
        {
          status: 200,
        },
      ),
  })
  await assert.rejects(
    () => badProvider.challenge({ type: 'slide', clientId: 'c', ts: 1 }),
    (error) => error instanceof CaptchaError && error.code === 'captcha.misconfigured',
  )

  const never = createHttpProvider({
    timeoutMs: 10,
    fetch: () => new Promise(() => {}),
  })
  await assert.rejects(
    () => never.challenge({ type: 'slide', clientId: 'c', ts: 1 }),
    (error) => error instanceof CaptchaError && error.code === 'http-timeout',
  )
})

test('http assessor: rejects pass without verification', async () => {
  const assessor = createHttpAssessor({
    fetch: async () =>
      new Response(JSON.stringify({ ok: true, data: { action: 'pass' } }), { status: 200 }),
  })
  await assert.rejects(
    () => assessor({ clientId: 'c', ts: 1 }),
    (error) => error instanceof CaptchaError && error.code === 'captcha.misconfigured',
  )
})

test('assets: manifest, URLs and node paths are consistent', () => {
  assert.equal(listBackgrounds().length, 40)
  assert.equal(listIcons().length, 40)
  const background = randomBackground()
  assert.ok(getBackground(background.id))
  assert.ok(backgroundUrl(background.id, '/gallery/').startsWith('/gallery/backgrounds/'))
  assert.ok(backgroundPathNode(background.id).length > 0)

  const icons = randomIcons(4)
  assert.equal(icons.length, 4)
  assert.ok(iconUrl(icons[0].id, '/gallery').includes('/gallery/icons/'))
  assert.ok(iconPathNode(icons[0].id).endsWith('.png'))
})
