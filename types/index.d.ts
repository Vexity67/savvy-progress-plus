export type Phase = 'plan' | 'design' | 'delegate' | 'review' | 'close'

export type PlannedTask = {
  title: string
  tier: string
  after: number[]
}

export type Flow = {
  title: string
  total: number
  done: number
  running: number
  phase: Phase
  isFinished: boolean
  tasks: PlannedTask[]
}

export type AgentStatus = 'running' | 'done' | 'failed'

export type AgentRun = {
  id: string
  agentId?: string
  type: string
  description: string
  model: string
  effort?: string
  status: AgentStatus
  startedAt: number
  endedAt?: number
  contextTokens: number
  contextMax: number
  tokens: number
  costUsd: number
  steps: number
  round: number
  /** Self-reported by the worker through the `step` tool. */
  stepDone?: number
  stepTotal?: number
  stepNote?: string
}

/** The session's own loop: Claude itself, not a subagent. */
export type MainAgent = {
  model: string
  effort?: string
  /** Model requests made by the main loop. */
  steps: number
  /** Tool calls made by the main loop. */
  tools: number
  tokens: number
  contextTokens: number
  costUsd: number
  /** Time spent in finished turns. */
  activeMs: number
  /** Start of the turn in progress, if one is running. */
  turnStartedAt?: number
}

/** One row of the context breakdown, as /context lists it. */
export type ContextRow = {
  id?: string
  name: string
  tokens: number
  kind: 'used' | 'free' | 'buffer' | 'deferred'
}

/** The main conversation's context window, last read at `at`. */
export type ContextSnap = {
  model: string
  used: number
  max: number
  percent: number
  rows: ContextRow[]
  at: number
  /** Why the last read failed, if it did. */
  error?: string
  /** The connected MCP servers, from the tools each one gives the session. */
  servers?: McpServerRow[]
}

/** One connected MCP server: its tools and what their schemas cost. */
export type McpServerRow = {
  name: string
  tools: number
  loaded: number
  tokens: number
}

/** Finished runs taken off the panel: still counted in the totals and in the plan. */
export type Retired = {
  cost: number
  tokens: number
  startedAt: number
  endedAt: number
  descriptions: string[]
}

export type Panel = {
  isCompact: boolean
  isDoneCollapsed: boolean
  autoOpenedFor: string
}

declare module 'claude-code' {
  interface PluginState {
    'savvy-progress-plus': {
      flow: Flow | null
      agents: AgentRun[]
      main: MainAgent | null
      context: ContextSnap | null
      retired: Retired | null
      panel: Panel
      now: number
    }
  }
}
