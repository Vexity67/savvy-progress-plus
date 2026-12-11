# savvy-progress-plus

A Claude Code mod: a live progress bar above the prompt and an Agents panel showing Claude and every subagent at work. A fork of [savvy-progress](https://github.com/johnnyvizz/claude-kit/tree/main/plugins/savvy-progress) by johnnyvizz (MIT; see LICENSE).

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install savvy-progress-plus --marketplace Vexity67/savvy-progress-plus
```

Answer `y` to add the marketplace, then press Enter for the user scope.

From a shell:

```
claude plugin install savvy-progress-plus --marketplace Vexity67/savvy-progress-plus
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `Vexity67/savvy-progress-plus`, then Add plugin.

Turn the original savvy-progress off first if you have it: both register `/agents-info`.

## What the fork adds

- **Main agent card**: Claude itself, with model, effort, steps, tool calls, tokens, estimated cost and working time. The header totals include it.
- **Live bar**: while Claude works and no flow is reported, the bar above the prompt shows its steps, tools and time, filling with its context use. A finished flow shows "Done" for 8 seconds, then clears.
- **Context section**: the panel shows the context window like `/context`: % used, a bar split by category, and each category's tokens.
- **Connected MCP**: under Context, each connected MCP server with its tool count and how many tokens its tools take.
- **Helper costumes**: general-purpose wears a propeller beanie, Plan a beret with a blueprint, claude-code-guide a wizard hat, web-fetch a bucket hat with a fishing rod, fork a ninja headband, Explore a pirate hat. Each animates while working.
- **No lingering**: a finished subagent leaves the panel 6 seconds after it is done; its cost and tokens stay in the totals.
- Bigger crabs.

Tools are named `mcp__savvy-progress-plus__progress` and `mcp__savvy-progress-plus__step`.

What follows is the original README.


A Claude Code mod: a progress bar above the prompt and a live panel of subagents. Made for the savvy-flow skill (from johnnyvizz/claude-kit), and useful with any subagents.

- **Progress bar**: the flow's title, phase, accepted tasks out of planned, and a button with the crew size that opens the panel. It appears once something reports progress (savvy-flow does) or a `savvy-*` worker starts.
- **Agents panel** (`/agents-info` toggles it; `/agents-info open` opens it or brings it forward without toggling): running, finished and planned subagents with model, effort, task progress, context, estimated cost and time. Working crabs walk, and each savvy tier animates its prop: the astronaut floats, the detective sweeps the magnifier, the engineer turns the wrench, the chef tosses the omelette, the racer runs with a fluttering flag. `prefers-reduced-motion` stops them.

## Tools it adds

- `mcp__savvy-progress-plus__progress`: the orchestrator reports the plan, phase and accepted tasks. Only the main session can: a call from a subagent is ignored, so a worker cannot rename, finish or reset the flow.
- `mcp__savvy-progress-plus__step`: a worker reports its own steps (`done`, `total`, `note`). A worker that does not report shows its context fill in grey instead. The tool is listed up front rather than behind ToolSearch, and each `savvy-*` worker gets one line at the end of its brief asking for these reports.

Cost is a rough estimate from token counts and a built-in per-model price table (`PRICES` in `hooks/register.tsx`, list prices as of 2026-10-10), not a bill. Cache writes are priced at the 1-hour rate, which is what Claude Code writes on a subscription; a session that writes 5-minute entries is overestimated there.

## Settings

`language`: `auto` (default), `en`, `ru` or `he`. Hebrew draws the bar and the panel right to left. `auto` follows Claude Code's `language` setting, then the system locale, and falls back to English. Set it in `/config`, or, for a mod loaded by hand, in `~/.claude/settings.json`:

```json
{ "pluginConfigs": { "savvy-progress-plus": { "options": { "language": "ru" } } } }
```

`autoOpen`: `savvy` (default) or `any`. With `savvy` the panel opens by itself when a `savvy-*` worker starts or a plan is reported. With `any` it also opens, once per session, when any other subagent starts. `/agents-info` toggles it either way.

