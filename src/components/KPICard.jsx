export default function KPICard({ title, value, subtitle, color = 'blue', trend = null, icon }) {
  const colorMap = {
    blue:   { bg: 'bg-blue-500/10',   border: 'border-blue-500/30',   text: 'text-blue-400',   val: 'text-blue-300' },
    green:  { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400', val: 'text-emerald-300' },
    red:    { bg: 'bg-red-500/10',    border: 'border-red-500/30',    text: 'text-red-400',    val: 'text-red-300' },
    yellow: { bg: 'bg-amber-500/10',  border: 'border-amber-500/30',  text: 'text-amber-400',  val: 'text-amber-300' },
    purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', val: 'text-purple-300' },
  }
  const c = colorMap[color] || colorMap.blue

  return (
    <div className={`rounded-xl border ${c.bg} ${c.border} p-4 flex flex-col gap-2`}>
      <div className="flex items-center justify-between">
        <span className={`text-xs font-semibold uppercase tracking-wider ${c.text}`}>{title}</span>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <div className={`text-3xl font-bold ${c.val}`}>{value}</div>
      {subtitle && <div className="text-xs text-slate-400">{subtitle}</div>}
      {trend !== null && (
        <div className={`text-xs font-medium ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last check
        </div>
      )}
    </div>
  )
}
