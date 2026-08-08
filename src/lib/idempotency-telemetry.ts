import { telemetry } from './telemetry'
import * as idemp from './idempotency-file'

// Lightweight telemetry-enhanced wrappers for idempotency
export async function idempotencyGetWithTelemetry(key: string){
  try{
    const val = await idemp.idempotencyGetFile(key)
    if (val) telemetry.info('idempotency.hit', { key })
    else telemetry.info('idempotency.miss', { key })
    return val
  } catch (e){
    telemetry.error('idempotency.get_error', { key, err: String(e) })
    throw e
  }
}

export async function idempotencySetWithTelemetry(key: string, entry: any){
  try{
    await idemp.idempotencySetFile(key, entry)
    telemetry.info('idempotency.set', { key })
  } catch (e){
    telemetry.error('idempotency.set_error', { key, err: String(e) })
    throw e
  }
}
