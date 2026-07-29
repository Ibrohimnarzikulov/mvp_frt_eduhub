import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { Send, Search, Loader2, ArrowLeft, MessageSquare } from 'lucide-react'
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
    if (sameDay) return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
    const diff = (now - d) / 1000
    if (diff < 86400) return 'Kecha'
    if (diff < 604800) return `${Math.floor(diff / 86400)}k oldin`
    return d.toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit' })
  } catch {
    return ''
  }
}

const MOBILE_BREAK = 640

const Chat = () => {
  const { user } = useAuth()
  const { conversations, getMessages, sendMessage, fetchConversations } = useApp()
  const [selected, setSelected] = useState(null)
  const [messages, setMessages] = useState([])
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [search, setSearch] = useState('')
  const [isMobile, setIsMobile] = useState(window.innerWidth < MOBILE_BREAK)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < MOBILE_BREAK)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (user) fetchConversations()
  }, [user]) // eslint-disable-line

  useEffect(() => {
    if (!selected && conversations.length > 0 && !isMobile) {
      setSelected(conversations[0].id)
    }
  }, [conversations, selected, isMobile])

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

  const openConversation = useCallback((id) => {
    setSelected(id)
    setTimeout(() => inputRef.current?.focus(), 100)
  }, [])

  const goBack = useCallback(() => {
    setSelected(null)
  }, [])

  const send = async () => {
    if (!input.trim() || !selected || sending) return
    setSending(true)
    const text = input.trim()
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
      fetchConversations()
    }
  }

  const conv = conversations.find(c => c.id === selected)

  const showList = isMobile ? !selected : true
  const showThread = isMobile ? !!selected : true

  // ── Conversation list panel ──
  const listPanel = (
    <div style={{
      width: isMobile ? '100%' : 300,
      flexShrink: 0,
      background: 'var(--color-surface)',
      borderRight: isMobile ? 'none' : '1px solid var(--color-border)',
      display: showList ? 'flex' : 'none',
      flexDirection: 'column',
      height: '100%',
    }}>
      {/* Header */}
      <div style={{ padding: '14px 14px 10px', borderBottom: '1px solid var(--color-border)' }}>
        <h2 style={{
          fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 800,
          color: 'var(--color-text)', margin: '0 0 10px',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <MessageSquare size={20} style={{ color: 'var(--color-accent)' }} />
          Xabarlar
        </h2>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{
            position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
            color: 'var(--color-text-muted)',
          }} />
          <input
            className="edu-input"
            placeholder="Qidirish..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 32, fontSize: 13, width: '100%', borderRadius: 20 }}
          />
        </div>
      </div>

      {/* Conversation list */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <p style={{ padding: 24, color: 'var(--color-text-muted)', fontSize: 13, textAlign: 'center' }}>
            {search ? 'Topilmadi' : 'Suhbatlar yo\'q'}
          </p>
        ) : filtered.map(c => {
          const isActive = selected === c.id
          return (
            <button
              key={c.id}
              onClick={() => openConversation(c.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, width: '100%',
                padding: '12px 14px', border: 'none', cursor: 'pointer', textAlign: 'left',
                background: isActive ? 'rgba(34,197,94,0.1)' : 'transparent',
                borderBottom: '1px solid var(--color-border)',
                transition: 'background 0.15s ease',
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                background: isActive ? 'var(--color-accent)' : 'var(--color-primary)',
                border: '2px solid var(--color-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700,
                color: isActive ? '#fff' : 'var(--color-accent)',
              }}>
                {getInitials(c.name || c.partner_name || c.partner_username)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    fontSize: 14, fontWeight: 600, color: 'var(--color-text)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {c.name || c.partner_name || c.partner_username || 'Foydalanuvchi'}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)', flexShrink: 0, marginLeft: 8 }}>
                    {formatTime(c.last_message_at || c.lastMsgTime)}
                  </span>
                </div>
                <p style={{
                  margin: '2px 0 0', fontSize: 12,
                  color: 'var(--color-text-muted)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {c.last_message || c.lastMsg || 'Xabar yo\'q'}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )

  // ── Message thread panel ──
  const threadPanel = (
    <div style={{
      flex: 1, display: showThread ? 'flex' : 'none',
      flexDirection: 'column', background: 'var(--color-card)', minWidth: 0,
      height: '100%',
    }}>
      {conv ? (
        <>
          {/* Header with back button */}
          <div style={{
            padding: '10px 14px', borderBottom: '1px solid var(--color-border)',
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'var(--color-surface)',
          }}>
            {isMobile && (
              <button
                onClick={goBack}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  padding: 6, borderRadius: 8, display: 'flex', alignItems: 'center',
                  color: 'var(--color-accent)',
                }}
              >
                <ArrowLeft size={22} />
              </button>
            )}
            <div style={{
              width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
              background: 'var(--color-accent)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700, color: '#fff',
            }}>
              {getInitials(conv.name || conv.partner_name)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--color-text)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {conv.name || conv.partner_name || conv.partner_username}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: isMobile ? '12px 10px' : '16px 20px',
            display: 'flex', flexDirection: 'column', gap: 8,
            background: 'var(--color-card)',
          }}>
            {loadingMsgs && messages.length === 0 ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
                <Loader2 size={24} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
              </div>
            ) : messages.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <MessageSquare size={32} style={{ color: 'var(--color-border)' }} />
                <p style={{ color: 'var(--color-text-muted)', fontSize: 13, margin: 0 }}>
                  Xabarlar yo'q — birinchi bo'lib yozing!
                </p>
              </div>
            ) : messages.map(m => {
              const isMe = m.from === 'me' || m.is_mine || m.sender === user?.id
              return (
                <div key={m.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: isMobile ? '80%' : '65%',
                    padding: '10px 14px',
                    borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    background: isMe ? 'var(--color-accent)' : 'var(--color-surface)',
                    color: isMe ? '#fff' : 'var(--color-text)',
                    fontSize: 14, lineHeight: 1.5,
                    boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                  }}>
                    <p style={{ margin: '0 0 4px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {m.text || m.body}
                    </p>
                    <p style={{ margin: 0, fontSize: 10, opacity: 0.6, textAlign: 'right' }}>
                      {formatTime(m.created_at || m.time)}
                    </p>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: isMobile ? '8px 10px' : '12px 20px',
            borderTop: '1px solid var(--color-border)',
            display: 'flex', gap: 8, alignItems: 'flex-end',
            background: 'var(--color-surface)',
          }}>
            <input
              ref={inputRef}
              className="edu-input"
              placeholder="Xabar yozing..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              style={{ flex: 1, borderRadius: 20, paddingLeft: 16 }}
            />
            <button
              className="edu-btn edu-btn-accent"
              onClick={send}
              disabled={sending || !input.trim()}
              style={{
                padding: '10px 14px', flexShrink: 0, borderRadius: '50%',
                width: 42, height: 42, display: 'flex', alignItems: 'center',
                justifyContent: 'center',
                opacity: (sending || !input.trim()) ? 0.5 : 1,
              }}
            >
              <Send size={18} />
            </button>
          </div>
        </>
      ) : !isMobile ? (
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 12,
        }}>
          <MessageSquare size={48} style={{ color: 'var(--color-border)' }} />
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, margin: 0 }}>
            Suhbatni tanlang
          </p>
        </div>
      ) : null}
    </div>
  )

  return (
    <div className="fade-in" style={{
      height: 'calc(100vh - 120px)',
      display: 'flex',
      borderRadius: isMobile ? 0 : 16,
      overflow: 'hidden',
      border: isMobile ? 'none' : '1px solid var(--color-border)',
    }}>
      {listPanel}
      {threadPanel}
    </div>
  )
}

export default Chat
