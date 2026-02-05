#!/usr/bin/env node
import { startAuthUi } from '../src/start.js'

function parseArgs(argv) {
  const args = {}
  for (const a of argv.slice(2)) {
    if (a.startsWith('--port=')) {
      args.port = Number(a.split('=')[1])
    } else if (a.startsWith('--host=')) {
      args.host = String(a.split('=')[1])
    } else if (a.startsWith('--base-path=')) {
      args.basePath = String(a.split('=')[1])
    } else if (a.startsWith('--basePath=')) {
      args.basePath = String(a.split('=')[1])
    }
  }
  return args
}

const args = parseArgs(process.argv)
await startAuthUi({ port: args.port, host: args.host, basePath: args.basePath })
