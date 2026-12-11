import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

const PLUGIN = 'savvy-progress-plus'
const pane = { title: '', isFocused: false, bodyColumns: 80, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} } as const

// 90K of prompt and 2K of output on Haiku 5.5 at low effort.
const REQUEST = { input_tokens: 10_000, output_tokens: 2_000, cache_read_input_tokens: 80_000, cache_creation_input_tokens: 0 }

const setup = (on: On) => {
  const clock = mock.clock(on)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('turn.start', (_$, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }) as never)
  on('tool.call', () => ({ result: 'ok' }) as never)
  on('turn.step', async function* () {
    return { turnId: 'm1', index: 0, answer: '', toolUses: [], stopReason: 'end_turn', usage: { model: 'claude-haiku-5-5', ...REQUEST } } as never
  })
  return clock
}

// One main-loop turn: no agentId anywhere.
const mainTurn = async ($: Engine, tools: number) => {
  await ($.turn.start as (e: unknown) => Promise<unknown>)({ text: 'hi', turnId: 'm1' })
  const stream = ($.turn.step as (e: unknown) => AsyncIterable<unknown>)({ turnId: 'm1', index: 0, model: 'claude-haiku-5-5', effort: 'low', messageCount: 1 })
  for await (const _ of stream) void _
  for (let i = 0; i < tools; i++) await ($.tool.call as (e: unknown) => Promise<unknown>)({ tool: 'Read', tool_use_id: `r${i}` })
  await ($.turn.complete as (e: unknown) => Promise<unknown>)({ turnId: 'm1', reason: 'answer', answer: 'ok', durationMs: 65_000, isAborted: false })
}

const mount = ($: Engine) => $.ui.mount({ plugin: PLUGIN, surface: 'terminal', component: 'Pane', requestId: 'savvy-agents', props: pane })

test('main: the card names Claude with its model, tier and effort', async ($, on) => {
  setup(on)
  await mainTurn($, 0)
  const ui = await mount($)
  expect(await ui.find({ type: 'Text', text: /Main agent/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^Claude$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /light · Haiku 5\.5 · low/ })).toBeDefined()
})

test('main: steps, tools and tokens count the main loop', async ($, on) => {
  setup(on)
  await mainTurn($, 2)
  const ui = await mount($)
  expect(await ui.find({ type: 'Text', text: /1 steps · 2 tools · 92k tok · ≈\$0\.\d\d · 1:05/ })).toBeDefined()
})

test('main: a subagent does not count toward the main card', async ($, on) => {
  setup(on)
  await mainTurn($, 0)
  await ($.tool.call as (e: unknown) => Promise<unknown>)({ tool: 'Read', tool_use_id: 'sub', agentId: 'a9' })
  const ui = await mount($)
  expect(await ui.find({ type: 'Text', text: /1 steps · 0 tools/ })).toBeDefined()
})

test('main: the panel is empty until the main loop has run', async ($, on) => {
  setup(on)
  const ui = await mount($)
  expect(await ui.find({ type: 'Text', text: /No subagents yet/ })).toBeDefined()
})

test('context: the panel lists the window as /context does, under its own head', async ($, on) => {
  setup(on)
  on('session.usage', () => ({
    value: {
      context: {
        window: 400_000,
        breakdown: {
          model: 'claude-opus-5-5',
          totalTokens: 252_700,
          maxTokens: 400_000,
          rawMaxTokens: 400_000,
          percentage: 63,
          categories: [
            { id: 'system_prompt', name: 'System prompt', tokens: 10_700, color: 'x', isDeferred: false, kind: 'used' },
            { id: 'messages', name: 'Messages', tokens: 186_500, color: 'x', isDeferred: false, kind: 'used' },
            { id: 'mcp_tools_deferred', name: 'MCP tools (deferred)', tokens: 135_200, color: 'x', isDeferred: true, kind: 'deferred' },
            { id: 'free_space', name: 'Free space', tokens: 114_300, color: 'x', isDeferred: false, kind: 'free' },
          ],
          mcpTools: [
            { name: 'mcp__canva__a', serverName: 'claude.ai Canva', tokens: 1_000, isLoaded: false },
            { name: 'mcp__canva__b', serverName: 'claude.ai Canva', tokens: 2_000, isLoaded: true },
            { name: 'mcp__term__x', serverName: 'terminal', tokens: 500, isLoaded: true },
          ],
        },
      },
    },
  }) as never)
  await mainTurn($, 0)
  // turn.complete starts the read without waiting; let it land.
  await new Promise(r => setTimeout(r, 10))
  const ui = await mount($)
  expect(await ui.find({ type: 'Text', text: /^Context$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /253k \/ 400k · 63%/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /187k 46\.6%/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^Connected MCP$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Canva · claude\.ai/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /2 tools 3k/ })).toBeDefined()
})

test('linger: a finished subagent leaves the panel but stays in the totals', async ($, on) => {
  const clock = setup(on)
  on('agent.spawn', () => ({ model: 'claude-haiku-5-5', agentId: 'a1' }))
  await $.agent.spawn({ tool_use_id: 't1', prompt: 'p', description: 'Quick job', subagentType: 'web-fetch', provider: 'engine', parentModel: 'claude-haiku-5-5', background: false, fork: false } as never)
  await ($.turn.complete as (e: unknown) => Promise<unknown>)({ agentId: 'a1', reason: 'answer', answer: 'ok', durationMs: 1000, isAborted: false, turnId: 'w1', usage: { model: 'claude-haiku-5-5', ...REQUEST } })
  const before = await mount($)
  expect(await before.find({ type: 'Text', text: /Quick job/ })).toBeDefined()
  await clock.advance(7000)
  const after = before
  expect(await after.find({ type: 'Text', text: /Quick job/ })).toBeUndefined()
  expect(await after.find({ type: 'Text', text: /≈\$0\.0\d · 92k/ })).toBeDefined()
})

test('bar: a finished flow clears itself after a few seconds', async ($, on) => {
  const clock = setup(on)
  await $.tool.call({ tool: 'mcp__savvy-progress-plus__progress', title: 'Demo', total: 1, done: 1, finished: true } as never)
  const bar = await $.ui.mount({ plugin: 'savvy-progress-plus', surface: 'terminal', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 100 } as never })
  expect(await bar.find({ type: 'Text', text: /Demo/ })).toBeDefined()
  await clock.advance(9000)
  expect(await bar.find({ type: 'Text', text: /Demo/ })).toBeUndefined()
})
