import React, { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { Send, Search, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const getInitials = (name) => {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  return parts.length >= 2
    ? parts[0][0].toUpperCase() + parts[1][0].toUpperCase()
    : name.slice(0, 2).toUpperCase()
}

const formatTime = (iso) => {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    const now = new Date()
    const sameDay = d.toDateString() === now.toDateString()
    if (sameDay) {
      return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
    }
    const diff = (now - d) / 1000
    if (diff < 86400) return 'Kecha'
    if (diff < 604800) return `${Math.floor(diff / 86400)}d oldin`
    return d.toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit' })
  } catch {
    return ''
  }
}

const Chat = () => {
  const { user } = useAuth()
  const { conversations, getMessages, sendMessage, fetchConversations } = useApp()
  const [selected, setSelected] = useState(null)
  const [messages, setMessages]   = useState([])
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [input, setInput]         = useState('')
  const [sending, setSending]     = useState(false)
  const [search, setSearch]       = useState('')
  const bottomRef                 = useRef(null)

  useEffect(() => {
    if (user) fetchConversations()
  }, [user]) // eslint-disable-line

  // Birinchi suhbatni tanlash
  useEffect(() => {
    if (!selected && conversations.length > 0) {
      setSelected(conversations[0].id)
    }
  }, [conversations, selected])

  // Tanlangan suhbat uchun xabarlarni yuklash
  useEffect(() => {
    if (!selected) return
    setLoadingMsgs(true)
    getMessages(selected)
      .then(setMessages)
      .finally(() => setLoadingMsgs(false))
  }, [selected]) // eslint-disable-line

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Polling — yangi xabarlarni har 8 sekundda tekshirish
  useEffect(() => {
    if (!selected) return
    const t = setInterval(() => {
      getMessages(selected).then(setMessages)
    }, 8000)
    return () => clearInterval(t)
  }, [selected]) // eslint-disable-line

  const filtered = conversations.filter(c =>
    (c.name || c.partner_name || '').toLowerCase().includes(search.toLowerCase())
  )

  const send = async () => {
    if (!input.trim() || !selected || sending) return
    setSending(true)
    const text = input.trim()
    // Optimistik qo'shish
    const optimistic = {
      id: `tmp_${Date.now()}`,
      from: 'me',
      text,
      time: formatTime(new Date().toISOString()),
    }
    setMessages(prev => [...prev, optimistic])
    setInput('')
    const res = await sendMessage(selected, text)
    setSending(false)
    if (res.error) {
      toast.error('Yuborib bo\'lmadi')
      setMessages(prev => prev.filter(m => m.id !== optimistic.id))
    } else {
      // Ro'yxatni yangilash
      fetchConversations()
    }
  }

  const conv = conversations.find(c => c.id === selected)

  return (
    <div className="fade-in" style={{ height: 'calc(100vh - 120px)', display: 'flex', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--color-border)' }}>
      {/* Conversation list */}
      <div style={{ width: 280, flexShrink: 0, background: 'var(--color-surface)', borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '16px 12px', borderBottom: '1px solid var(--color-border)' }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, color: 'var(--color-text)', margin: '0 0 10px' }}>
            💬 Xabarlar
          </h2>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input className="edu-input" placeholder="Qidirish..." value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 30, fontSize: 13 }} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <p style={{ padding: 20, color: 'var(--color-text-muted)', fontSize: 13, textAlign: 'center' }}>
              Suhbatlar yo'q
            </p>
          ) : filtered.map(c => {
            const isOnline = c.online || c.partner_online
            return (
              <button key={c.id} onClick={() => setSelected(c.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '12px 14px', border: 'none', cursor: 'pointer', textAlign: 'left',
                  background: selected === c.id ? 'rgba(34,197,94,0.1)' : 'transparent',
                  borderLeft: selected === c.id ? '3px solid var(--color-accent)' : '3px solid transparent',
                  borderBottom: '1px solid var(--color-border)',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: '50%', background: 'var(--color-primary)',
                    border: '2px solid var(--color-border)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--color-accent)',
                  }}>
                    {getInitials(c.name || c.partner_name || c.partner_username)}
                  </div>
                  {isOnline !== undefined && (
                    <span style={{
                      position: 'absolute', bottom: 0, right: 0,
                      width: 10, height: 10, borderRadius: '50%',
                      background: isOnline ? 'var(--color-accent)' : 'var(--color-border)',
                      border: '2px solid var(--color-surface)',
                    }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.name || c.partner_name || c.partner_username || 'Foydalanuvchi'}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--color-text-muted)', flexShrink: 0 }}>{formatTime(c.last_message_at || c.lastMsgTime)}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 11, color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.last_message || c.lastMsg || 'Xabar yo\'q'}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Message thread */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--color-card)', minWidth: 0 }}>
        {/* Header */}
        {conv ? (
          <>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ position: 'relative' }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', background: 'var(--color-primary)',
                  border: '2px solid var(--color-border)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--color-accent)',
                }}>
                  {getInitials(conv.name || conv.partner_name)}
                </div>
                {(conv.online !== undefined || conv.partner_online !== undefined) && (
                  <span style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: (conv.online || conv.partner_online) ? 'var(--color-accent)' : 'var(--color-border)', border: '2px solid var(--color-card)' }} />
                )}
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--color-text)' }}>{conv.name || conv.partner_name || conv.partner_username}</p>
                <p style={{ margin: 0, fontSize: 11, color: (conv.online || conv.partner_online) ? 'var(--color-accent)' : 'var(--color-text-muted)' }}>
                  {(conv.online || conv.partner_online) ? '🟢 Online' : '⚫ Offline'}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {loadingMsgs && messages.length === 0 ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
                  <Loader2 size={24} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
                </div>
              ) : messages.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13, padding: 40 }}>
                  Xabarlar yo'q. Birinchi bo'lib yozing!
                </p>
              ) : messages.map(m => {
                const isMe = m.from === 'me' || m.is_mine || m.sender === user?.id
                return (
                  <div key={m.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      maxWidth: '65%', padding: '10px 14px', borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      background: isMe ? 'var(--color-accent)' : 'var(--color-surface)',
                      color: isMe ? '#fff' : 'var(--color-text)',
                      fontSize: 14, lineHeight: 1.5,
                    }}>
                      <p style={{ margin: '0 0 4px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{m.text || m.body}</p>
                      <p style={{ margin: 0, fontSize: 10, opacity: 0.7, textAlign: 'right' }}>{formatTime(m.created_at || m.time)}</p>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--color-border)', display: 'flex', gap: 10 }}>
              <input
                className="edu-input"
                placeholder="Xabar yozing..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                style={{ flex: 1 }}
              />
              <button className="edu-btn edu-btn-accent" onClick={send} disabled={sending} style={{ padding: '10px 16px', flexShrink: 0, opacity: sending ? 0.7 : 1 }}>
                <Send size={16} />
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
            {conversations.length === 0 ? (
              <>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Hozircha suhbatlar yo'q</p>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>Yangi suhbat boshlash uchun kimnidir tanlang</p>
              </>
            ) : (
              <Loader2 size={32} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Chat
