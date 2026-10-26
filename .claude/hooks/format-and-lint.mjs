#!/usr/bin/env node
// Roda após cada edição: Prettier em qualquer arquivo suportado, ESLint --fix em código TS/JS.
// Exit 2 devolve o erro do linter ao Claude para ele corrigir.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { extname } from 'node:path'

const IGNORED = /(^|\/)(node_modules|dist)\/|pnpm-lock\.yaml$/
const PRETTIER_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.css', '.md', '.html', '.yml', '.yaml'])
const ESLINT_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'])

const pnpmExec = (...args) => spawnSync('pnpm', ['exec', ...args], { encoding: 'utf8' })

let file = ''
try {
  file = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.file_path ?? ''
} catch {
  process.exit(0)
}

if (!file || !existsSync(file) || IGNORED.test(file)) process.exit(0)

const ext = extname(file)

if (PRETTIER_EXT.has(ext)) pnpmExec('prettier', '--write', file)

if (ESLINT_EXT.has(ext)) {
  const result = pnpmExec('eslint', '--fix', file)
  if (result.status !== 0) {
    process.stderr.write(result.stdout + result.stderr)
    process.exit(2)
  }
}

process.exit(0)
