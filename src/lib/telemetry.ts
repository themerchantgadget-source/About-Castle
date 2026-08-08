const fs = {
  appendFileSync: require('fs').appendFileSync,
  existsSync: require('fs').existsSync,
  mkdirSync: require('fs').mkdirSync
}
const path = require('path')

function ensureDataDir(){
  const dir = path.resolve(process.cwd(), '.data')
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  return dir
}

export const telemetry = {
  info: (event:string, payload?:any) => {
    try {
      const msg = JSON.stringify({ level: 'info', event, payload: payload||{}, ts: new Date().toISOString() }) + '\n'
      // console sink
      console.info(`[telemetry] ${event}`, payload||{})
      // file sink for diagnostics (demo only)
      const dir = ensureDataDir()
      appendToFile(path.join(dir, 'telemetry.log'), msg)
    } catch(e){/* ignore */}
  },
  warn: (event:string, payload?:any) => {
    try {
      const msg = JSON.stringify({ level: 'warn', event, payload: payload||{}, ts: new Date().toISOString() }) + '\n'
      console.warn(`[telemetry] ${event}`, payload||{})
      const dir = ensureDataDir()
      appendToFile(path.join(dir, 'telemetry.log'), msg)
    } catch(e){/* ignore */}
  },
  error: (event:string, payload?:any) => {
    try {
      const msg = JSON.stringify({ level: 'error', event, payload: payload||{}, ts: new Date().toISOString() }) + '\n'
      console.error(`[telemetry] ${event}`, payload||{})
      const dir = ensureDataDir()
      appendToFile(path.join(dir, 'telemetry.log'), msg)
    } catch(e){/* ignore */}
  }
}

function appendToFile(file: string, msg: string){
  try{
    fs.appendFileSync(file, msg, { encoding: 'utf-8' })
  }catch(e){ /* ignore */ }
}
