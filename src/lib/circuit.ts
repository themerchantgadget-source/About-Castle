type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN'

export interface CircuitOptions {
  failureThreshold?: number
  successThreshold?: number
  cooldownMs?: number
  storageKey?: string
}

export class CircuitBreaker {
  private name: string
  private failureThreshold: number
  private successThreshold: number
  private cooldownMs: number
  private storageKey: string

  private failures: number = 0
  private successes: number = 0
  private state: CircuitState = 'CLOSED'
  private nextAttempt: number = 0

  constructor(name: string, opts: CircuitOptions = {}){
    this.name = name
    this.failureThreshold = opts.failureThreshold ?? 5
    this.successThreshold = opts.successThreshold ?? 2
    this.cooldownMs = opts.cooldownMs ?? 60_000
    this.storageKey = opts.storageKey ?? `circuit:${name}`
    this.load()
  }

  private load(){
    try {
      if (typeof localStorage === 'undefined') return
      const raw = localStorage.getItem(this.storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw)
      this.failures = parsed.failures || 0
      this.successes = parsed.successes || 0
      this.state = parsed.state || 'CLOSED'
      this.nextAttempt = parsed.nextAttempt || 0
    } catch (e) {
      // ignore corrupted state
    }
  }

  private persist(){
    try {
      if (typeof localStorage === 'undefined') return
      const payload = JSON.stringify({ failures: this.failures, successes: this.successes, state: this.state, nextAttempt: this.nextAttempt })
      localStorage.setItem(this.storageKey, payload)
    } catch (e) {
      // ignore
    }
  }

  public canRequest(): boolean {
    if (this.state === 'OPEN'){
      if (Date.now() > this.nextAttempt){
        this.state = 'HALF_OPEN'
        this.persist()
        return true
      }
      return false
    }
    return true
  }

  public recordSuccess(){
    if (this.state === 'HALF_OPEN'){
      this.successes += 1
      if (this.successes >= this.successThreshold){
        this.reset()
      }
    } else if (this.state === 'CLOSED'){
      this.resetFailures()
    }
    this.persist()
  }

  public recordFailure(){
    this.failures += 1
    if (this.failures >= this.failureThreshold){
      this.state = 'OPEN'
      this.nextAttempt = Date.now() + this.cooldownMs
      // reset counters
      this.successes = 0
    }
    this.persist()
  }

  private reset(){
    this.failures = 0
    this.successes = 0
    this.state = 'CLOSED'
    this.nextAttempt = 0
    this.persist()
  }

  private resetFailures(){
    this.failures = 0
    this.successes = 0
    this.persist()
  }
}
