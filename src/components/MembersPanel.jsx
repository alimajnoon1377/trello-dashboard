import { useState } from 'react'

const LIST_COLORS = {
  'Leads':             'bg-blue-500/20 text-blue-300',
  'First Message':     'bg-cyan-500/20 text-cyan-300',
  'Gift Delivered':    'bg-amber-500/20 text-amber-300',
  'Not Feedback':      'bg-purple-500/20 text-purple-300',
  'CRM Added':         'bg-emerald-500/20 text-emerald-300',
  'Hold':              'bg-gray-500/20 text-gray-300',
  'Lost':              'bg-red-500/20 text-red-300',
  'less than 5k follower': 'bg-orange-500/20 text-orange-300',
}

function listColor(listName) {
  const key = Object.keys(LIST_COLORS).find(k =>
    listName.toLowerCase().includes(k.toLowerCase())
  )
  return key ? LIST_COLORS[key] : 'bg-slate-700 text-slate-300'
}

function MemberCard({ member }) {
  const [open, setOpen] = useState(false)

  const initials = member.fullName
    ? member.fullName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : member.username?.slice(0, 2).toUpperCase() || '?'

  // Group cards by list
  const byList = member.cards.reduce((acc, card) => {
    acc[card.list_name] = acc[card.list_name] || []
    acc[card.list_name].push(card)
    return acc
  }, {})

  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
      {/* Member header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-700/40 transition-colors text-left"
      >
        {/* Avatar */}
        <div className="relative shrink-0">
          {member.avatarUrl ? (
            <img
              src={member.avatarUrl}
              alt={member.fullName}
              className="w-10 h-10 rounded-full border-2 border-slate-600 object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center border-2 border-slate-600">
              {initials}
            </div>
          )}
          {/* Card count badge */}
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs font-bold rounded-full flex items-center justify-center border border-slate-800">
            {member.card_count}
          </span>
        </div>

        {/* Name */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">
            {member.fullName || member.username}
          </p>
          <p className="text-xs text-slate-400">@{member.username}</p>
        </div>

        {/* List distribution pills */}
        <div className="hidden sm:flex items-center gap-1 flex-wrap justify-end max-w-xs">
          {Object.entries(byList).map(([listName, cards]) => (
            <span
              key={listName}
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${listColor(listName)}`}
            >
              {listName.replace(/[^\w\s]/g, '').trim()}: {cards.length}
            </span>
          ))}
        </div>

        {/* Toggle arrow */}
        <span className="text-slate-500 text-xs ml-2">{open ? '▲' : '▼'}</span>
      </button>

      {/* Expanded card list */}
      {open && (
        <div className="border-t border-slate-700 divide-y divide-slate-700/50">
          {Object.entries(byList).map(([listName, cards]) => (
            <div key={listName} className="px-4 py-2">
              <p className={`text-xs font-semibold mb-1.5 inline-block px-2 py-0.5 rounded-full ${listColor(listName)}`}>
                {listName.replace(/[^\w\s]/gi, '').trim()} ({cards.length})
              </p>
              <div className="space-y-1">
                {cards.map((card, i) => (
                  <a
                    key={i}
                    href={card.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-slate-300 hover:text-blue-400 transition-colors group"
                  >
                    <span className="w-1 h-1 rounded-full bg-slate-500 group-hover:bg-blue-400 shrink-0" />
                    <span className="truncate">{card.name}</span>
                    <span className="text-slate-600 group-hover:text-blue-400 shrink-0">↗</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function MembersPanel({ members }) {
  if (!members || members.length === 0) {
    return (
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6 text-center text-slate-500 text-sm">
        No members assigned to cards in this board.
      </div>
    )
  }

  const totalAssigned = members.reduce((s, m) => s + m.card_count, 0)

  return (
    <div>
      {/* Summary row */}
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <span className="text-xs text-slate-400">
          <span className="text-white font-semibold">{members.length}</span> members ·{' '}
          <span className="text-white font-semibold">{totalAssigned}</span> assigned cards
        </span>
        <div className="flex -space-x-2">
          {members.slice(0, 8).map((m, i) => (
            m.avatarUrl
              ? <img key={i} src={m.avatarUrl} alt={m.fullName}
                  className="w-7 h-7 rounded-full border-2 border-slate-800 object-cover"
                  title={m.fullName} />
              : <div key={i}
                  className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center border-2 border-slate-800"
                  title={m.fullName}>
                  {(m.fullName || m.username || '?')[0].toUpperCase()}
                </div>
          ))}
          {members.length > 8 && (
            <div className="w-7 h-7 rounded-full bg-slate-600 text-slate-300 text-xs font-bold flex items-center justify-center border-2 border-slate-800">
              +{members.length - 8}
            </div>
          )}
        </div>
      </div>

      {/* Member cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {members.map(m => (
          <MemberCard key={m.username} member={m} />
        ))}
      </div>
    </div>
  )
}
