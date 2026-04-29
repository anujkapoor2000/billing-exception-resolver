import { useState, useCallback } from 'react'

const BASE = '/api'

export function useExceptions() {
  const [exceptions, setExceptions] = useState([])
  const [logs, setLogs] = useState([])
  const [stats, setStats] = useState({ pending: 0, resolved: 0, escalated: 0, risk_amount: 0, recovered_amount: 0 })
  const [loading, setLoading] = useState(false)
  const [analysingId, setAnalysingId] = useState(null)
  const [resolvingId, setResolvingId] = useState(null)
  const [batchRunning, setBatchRunning] = useState(false)
  const [error, setError] = useState(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${BASE}/exceptions`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setExceptions(data.exceptions)
      setLogs(data.logs)
      setStats(data.stats)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const analyse = useCallback(async (exceptionId) => {
    setAnalysingId(exceptionId)
    setError(null)
    try {
      const res = await fetch(`${BASE}/analyse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exceptionId })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      // Refresh data after analysis
      await fetchAll()
      return data
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setAnalysingId(null)
    }
  }, [fetchAll])

  const resolve = useCallback(async (exceptionId, mode = 'auto') => {
    setResolvingId(exceptionId)
    setError(null)
    try {
      const res = await fetch(`${BASE}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exceptionId, mode })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await fetchAll()
      return data
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setResolvingId(null)
    }
  }, [fetchAll])

  const escalate = useCallback(async (exceptionId, escalateTo) => {
    setError(null)
    try {
      const res = await fetch(`${BASE}/escalate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exceptionId, escalateTo })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await fetchAll()
      return data
    } catch (e) {
      setError(e.message)
      return null
    }
  }, [fetchAll])

  const batchResolve = useCallback(async () => {
    setBatchRunning(true)
    setError(null)
    try {
      const res = await fetch(`${BASE}/batch-resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await fetchAll()
      return data
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setBatchRunning(false)
    }
  }, [fetchAll])

  const reset = useCallback(async () => {
    setError(null)
    try {
      await fetch(`${BASE}/reset`, { method: 'POST' })
      await fetchAll()
    } catch (e) {
      setError(e.message)
    }
  }, [fetchAll])

  return {
    exceptions, logs, stats,
    loading, analysingId, resolvingId, batchRunning, error,
    fetchAll, analyse, resolve, escalate, batchResolve, reset
  }
}
