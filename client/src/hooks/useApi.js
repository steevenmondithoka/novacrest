import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../services/api'
// Runs an API call. If it fails (or returns an empty list) and a fallback is given, the fallback is shown and `isFallback` is true.
export default function useApi(fn, deps = [], fallback) {
  const [state, setState] = useState({ data: fallback, loading: true, error: '', isFallback: Boolean(fallback) })
  const run = useCallback(() => {
    let live = true; setState(s => ({ ...s, loading: true, error: '' }))
    fn().then(d => live && setState({ data: fallback && Array.isArray(d) && !d.length ? fallback : d, loading: false, error: '', isFallback: Boolean(fallback && Array.isArray(d) && !d.length) }))
      .catch(e => live && setState({ data: fallback, loading: false, error: errorMessage(e), isFallback: Boolean(fallback) }))
    return () => { live = false }
  }, deps) // eslint-disable-line
  useEffect(run, [run])
  return { ...state, reload: run }
}
