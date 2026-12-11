import { expect, test } from 'claude-code/testing'
import { mainServers, MCP_SHOWN } from './register'

const row = (name: string, tools: number, tokens: number) => ({ name, tools, loaded: tools, tokens })

// The panel lists the heaviest servers, folds the app's ccd_* plumbing into one row
// and the rest into "+N more", so 24 servers read as a handful of lines.
test('mcp: the list folds to the main servers', async () => {
  const list = [
    row('4b6ad7af-c5d4-46f4-9495-28c308f5c0a1', 42, 46200),
    row('claude-artifacts', 41, 26100),
    row('computer-use', 24, 18500),
    row('ccd_session_mgmt', 21, 12100),
    row('Claude_Browser', 20, 8000),
    row('claude-in-chrome', 20, 10400),
    row('ccd_sidebar', 13, 3900),
    row('scheduled-tasks', 6, 5000),
    row('terminal', 5, 2900),
    row('claude.ai Gmail', 4, 1200),
  ]
  const shown = mainServers(list)
  const labels = shown.map(r => r.label)
  expect(labels.slice(0, MCP_SHOWN)).toEqual(['Connector 4b6ad7af', 'claude-artifacts', 'computer-use', 'claude-in-chrome', 'Claude_Browser'])
  expect(shown[MCP_SHOWN]).toMatchObject({ label: 'Claude app (2)', tools: 34, tokens: 16000, dim: true })
  expect(shown[MCP_SHOWN + 1]).toMatchObject({ label: '+3 more', tools: 15, tokens: 9100, dim: true })
  expect(shown.length).toBe(MCP_SHOWN + 2)
})

test('mcp: a short list shows as is', async () => {
  const shown = mainServers([row('claude.ai Canva', 3, 900)])
  expect(shown).toEqual([{ key: 'claude.ai Canva', label: 'Canva · claude.ai', tools: 3, tokens: 900 }])
})
