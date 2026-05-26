import { useState } from 'react'

const LIST_ACCENT = {
  'Leads':             'border-blue-500',
  'First Message':     'border-cyan-400',
  'Gift Delivered':    'border-amber-400',
  'Not Feedback':      'border-purple-400',
  'CRM Added':         'border-emerald-400',
  'Hold':              'border-gray-500',
  'Lost':              'border-red-500',
  'less than 5k follower': 'border-orange-400',
}

function MemberAvatar({ member }) {
  const initials = member.fullName
    ? member.fullName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : member.username?.slice(0, 2).toUpperCase() || '?'

  return (
    <div className="relative group/avatar">
      {member.avatarUrl ? (
        <img
          src={member.avatarUrl}
          alt={member.fullName || member.username}
          className="w-6 h-6 rounded-full border-2 border-slate-700 object-cover"
          onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
        />
      ) : null}
      <div
        className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center border-2 border-slate-700"
        style={{ display: member.avatarUrl ? 'none' : 'flex' }}
      >
        {initials}
      </div>
      {/* Tooltip */}
      <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-700 text-white text-xs rounded px-2 py-0.5 whitespace-nowrap opacity-0 group-hover/avatar:opacity-100 transition-opacity pointer-events-none z-20">
        {member.fullName || member.username}
      </div>
    </div>
  )
}

function CardRow({ card }) {
  return (
    <a
      href={card.url}
      target="_blank"
      rel="noopener noreferrer"
      className="card-row flex items-start gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors"
    >
      {/* Member avatars */}
      {card.members?.length > 0 && (
        <div className="flex -space-x-1.5 mt-0.5 shrink-0">
          {card.members.slice(0, 3).map((m, i) => (
            <MemberAvatar key={i} member={m} />
          ))}
          {card.members.length > 3 && (
            <div className="w-6 h-6 rounded-full bg-slate-600 text-slate-300 text-xs font-bold flex items-center justify-center border-2 border-slate-700">
              +{card.members.length - 3}
            </div>
          )}
        </div>
      )}

      {/* No member: show placeholder dot */}
      {(!card.members || card.members.length === 0) && (
        <div className="w-6 h-6 rounded-full bg-slate-700/50 border border-slate-600 flex items-center justify-center shrink-0 mt-0.5">
          <span className="text-slate-500 text-xs">—</span>
        </div>
      )}

      {/* Card content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-200 truncate">{card.name || '(no name)'}</p>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          {card.labels?.map(lbl => (
            <span key={lbl} className="text-xs bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded">
              {lbl}
            </span>
          ))}
          {card.attachments > 0 && (
            <span className="text-xs text-slate-500">📎 {card.attachments}</span>
          )}
          {card.due && (
            <span className="text-xs text-amber-400">
              🗓 {new Date(card.due).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
      <span className="text-slate-600 text-xs mt-1 shrink-0">↗</span>
    </a>
  )
}

export default function ListColumn({ list }) {
  const [expanded, setExpanded] = useState(false)

  // Find accent by partial name match
  const accent = Object.entries(LIST_ACCENT).find(([key]) =>
    list.name.toLowerCase().includes(key.toLowerCase())
  )?.[1] || 'border-slate-600'

  const visibleCards = expanded ? list.cards : list.cards.slice(0, 5)

  // Count cards with/without members
  const withMember    = list.cards.filter(c => c.members?.length > 0).length
  const withoutMember = list.cards.length - withMember

  return (
    <div
      className={`bg-slate-800/60 border border-slate-700 border-t-2 ${accent} rounded-xl flex flex-col`}
      style={{ minWidth: 240 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
        <h3 className="text-sm font-semibold text-white truncate">{list.name}</h3>
        <span className="text-xs font-bold bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">
          {list.count}
        </span>
      </div>

      {/* Member stats */}
      {list.cards.length > 0 && (
        <div className="flex items-center gap-2 px-4 py-1.5 border-b border-slate-700/50 text-xs text-slate-500">
          <span className="text-emerald-400 font-medium">{withMember} assigned</span>
          {withoutMember > 0 && <span>· {withoutMember} unassigned</span>}
        </div>
      )}

      {/* Cards */}
      <div className="flex-1 overflow-y-auto max-h-72 py-1">
        {list.cards.length === 0 ? (
          <p className="text-slate-500 text-xs text-center py-4">Empty</p>
        ) : (
          <>
            {visibleCards.map(card => <CardRow key={card.id} card={card} />)}
            {list.cards.length > 5 && (
              <button
                onClick={() => setExpanded(e => !e)}
                className="w-full text-xs text-slate-400 hover:text-blue-400 py-2 transition-colors"
              >
                {expanded ? '▲ Show less' : `▼ Show ${list.cards.length - 5} more`}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
