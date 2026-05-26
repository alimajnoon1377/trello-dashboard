import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import KPICard from './components/KPICard'
import BoardChart from './components/BoardChart'
import ListColumn from './components/ListColumn'
import MembersPanel from './components/MembersPanel'

const REFRESH_MS = 60_000

function formatTime(date) {
  if (!date) return '—'
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function HealthBadge({ score }) {
  const color =
    score >= 70 ? 'text-emerald-400 bg-emerald-400/10 border-emerald-500/30' :
    score >= 40 ? 'text-amber-400 bg-amber-400/10 border-amber-500/30' :
                  'text-red-400 bg-red-400/10 border-red-500/30'
  const label = score >= 70 ? 'Healthy' : score >= 40 ? 'Moderate' : 'At Risk'
  return (
    <span className={`text-xs font-semibold border px-2.5 py-1 rounded-full ${color}`}>
      Pipeline: {label} ({score})
    </span>
  )
}

export default function App() {
  const [boards, setBoards]           = useState([])
  const [activeBoardId, setActiveBoardId] = useState('')
  const [data, setData]               = useState(null)
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [countdown, setCountdown]     = useState(REFRESH_MS / 1000)

  // Fetch board list once on mount
  useEffect(() => {
    axios.get('/api/boards').then(res => {
      setBoards(res.data)
      if (res.data.length > 0) setActiveBoardId(res.data[0].id)
    }).catch(() => {})
  }, [])

  const fetchData = useCallback(async (bid) => {
    if (!bid) return
    try {
      const res = await axios.get(`/api/board?board_id=${bid}`)
      setData(res.data)
      setLastUpdated(new Date())
      setError(null)
      setCountdown(REFRESH_MS / 1000)
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load board data')
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch when active board changes
  useEffect(() => {
    if (!activeBoardId) return
    setLoading(true)
    setData(null)
    fetchData(activeBoardId)
    const interval = setInterval(() => fetchData(activeBoardId), REFRESH_MS)
    return () => clearInterval(interval)
  }, [activeBoardId, fetchData])

  // Countdown ticker
  useEffect(() => {
    const tick = setInterval(() => setCountdown(c => c > 0 ? c - 1 : REFRESH_MS / 1000), 1000)
    return () => clearInterval(tick)
  }, [])

  const handleTabClick = (id) => {
    if (id === activeBoardId) return
    setActiveBoardId(id)
  }

  return (
    <div className="min-h-screen px-4 py-6 max-w-screen-2xl mx-auto">

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {data?.board?.name || 'Trello Dashboard'}
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Real-time pipeline &nbsp;·&nbsp;
            <span className="text-slate-500">Updated {formatTime(lastUpdated)}</span>
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {data && <HealthBadge score={data.kpis.pipeline_health_score} />}
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot inline-block" />
            Refresh in {countdown}s
          </span>
          <button
            onClick={() => fetchData(activeBoardId)}
            className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-lg transition-colors"
          >
            ↻ Refresh
          </button>
        </div>
      </header>

      {/* Board Tabs */}
      {boards.length > 1 && (
        <div className="flex gap-2 mb-6 border-b border-slate-700 pb-0">
          {boards.map(board => (
            <button
              key={board.id}
              onClick={() => handleTabClick(board.id)}
              className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-all border-b-2 -mb-px ${
                activeBoardId === board.id
                  ? 'border-blue-500 text-blue-400 bg-blue-500/10'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {board.name}
            </button>
          ))}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Loading board data…</p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="bg-red-900/20 border border-red-700 rounded-xl p-6 max-w-md mx-auto text-center mt-8">
          <p className="text-red-400 text-lg font-semibold mb-2">⚠ Error</p>
          <p className="text-slate-400 text-sm mb-4">{error}</p>
          <button
            onClick={() => fetchData(activeBoardId)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Dashboard Content */}
      {data && !loading && (
        <>
          {/* KPI Grid */}
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
            <KPICard title="Total Pipeline" value={data.kpis.total_in_pipeline}
              subtitle="All contacts" color="blue" icon="🏗" />
            <KPICard title="Raw Leads" value={data.kpis.leads_count}
              subtitle="Uncontacted" color="purple" icon="👥" />
            <KPICard title="Active Pipeline" value={data.kpis.active_pipeline}
              subtitle={`${data.kpis.active_rate}% of total`} color="blue" icon="🔥" />
            <KPICard title="CRM Added" value={data.kpis.crm_added}
              subtitle={`${data.kpis.crm_conversion_rate}% conversion`} color="green" icon="✅" />
            <KPICard title="Lost" value={data.kpis.lost}
              subtitle={`${data.kpis.lost_rate}% drop-off`} color="red" icon="✗" />
            <KPICard title="< 5K Leads" value={data.kpis.low_follower_count}
              subtitle="Low followers" color="yellow" icon="⚠" />
          </section>

          {/* Chart */}
          <section className="mb-8">
            <BoardChart lists={data.lists} />
          </section>

          {/* Funnel */}
          <section className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 mb-8">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Conversion Funnel
            </h2>
            <div className="flex items-end gap-1 h-10">
              {data.lists.filter(l => l.count > 0).map(l => {
                const pct = Math.round((l.count / data.kpis.total_in_pipeline) * 100)
                return (
                  <div key={l.id} className="flex-1 group relative">
                    <div
                      className="bg-blue-500/60 hover:bg-blue-400/80 rounded-sm transition-all"
                      style={{ height: `${Math.max(4, pct * 2)}px` }}
                    />
                    <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-700 text-white text-xs rounded px-1.5 py-0.5 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      {l.name}: {l.count} ({pct}%)
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex gap-1 mt-1">
              {data.lists.filter(l => l.count > 0).map(l => (
                <div key={l.id} className="flex-1 text-center text-xs text-slate-600 truncate">{l.count}</div>
              ))}
            </div>
          </section>

          {/* List Columns */}
          <section>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Board Lists</h2>
            <div className="flex gap-3 overflow-x-auto pb-4">
              {data.lists.map(list => <ListColumn key={list.id} list={list} />)}
            </div>
          </section>

          {/* Members Section */}
          <section className="mt-8">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <span>👤 Members</span>
              {data.members?.length > 0 && (
                <span className="bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full text-xs font-bold">
                  {data.members.length}
                </span>
              )}
            </h2>
            <MembersPanel members={data.members} />
          </section>
        </>
      )}

      <footer className="mt-10 text-center text-xs text-slate-600">
        Trello Pipeline Dashboard · Auto-refreshes every 60s
      </footer>
    </div>
  )
}
