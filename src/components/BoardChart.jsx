import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LabelList,
} from 'recharts'

const LIST_COLORS = {
  'Leads':             '#4f6ef7',
  'First Message':     '#06b6d4',
  'Gift Delivered':    '#f59e0b',
  'Not Feedback':      '#8b5cf6',
  'CRM Added':         '#10b981',
  'Hold':              '#6b7280',
  'Lost':              '#ef4444',
  'less than 5k follower': '#f97316',
}

const DEFAULT_COLOR = '#64748b'

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload
    return (
      <div className="bg-slate-800 border border-slate-600 rounded-lg p-3 shadow-xl text-sm">
        <p className="font-semibold text-white mb-1">{d.name}</p>
        <p className="text-slate-300">{d.count} cards</p>
      </div>
    )
  }
  return null
}

export default function BoardChart({ lists }) {
  const data = lists
    .filter(l => l.count > 0)
    .map(l => ({ name: l.name, count: l.count }))

  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
        Cards per List
      </h2>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            angle={-35}
            textAnchor="end"
            interval={0}
            tickLine={false}
            axisLine={false}
          />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={LIST_COLORS[entry.name] || DEFAULT_COLOR}
              />
            ))}
            <LabelList dataKey="count" position="top" style={{ fill: '#cbd5e1', fontSize: 11 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
