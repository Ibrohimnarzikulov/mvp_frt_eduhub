import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import PaymentModal from '../components/PaymentModal'
import { Check, Loader2, Clock } from 'lucide-react'

// Obuna muddatlari — hammasida imkoniyat teng, faqat narx/muddat farqi.
const tiers = [
  {
    id: 'week',
    name: '1 hafta',
    price: 9000,
    color: 'var(--color-text-muted)',
    features: ['Barcha kurslar', 'Video darslar', 'Cheksiz testlar'],
  },
  {
    id: 'month',
    name: '1 oy',
    price: 21000,
    color: 'var(--color-accent)',
    features: ['Barcha kurslar', 'Video darslar', 'Cheksiz testlar', 'Sertifikatlar'],
    badge: '🔥 MASHHUR',
  },
  {
    id: 'year',
    name: '1 yil',
    price: 50000,
    color: 'var(--color-amber)',
    features: ['Barcha kurslar', 'Video darslar', 'Cheksiz testlar', 'Sertifikatlar'],
    badge: '💎 QULAY',
  },
]

const statusMeta = {
  pending:   { label: 'Kutilmoqda',  color: 'var(--color-amber)' },
  confirmed: { label: 'Tasdiqlandi', color: 'var(--color-accent)' },
  approved:  { label: 'Tasdiqlandi', color: 'var(--color-accent)' },
  rejected:  { label: 'Rad etildi',  color: 'var(--color-danger)' },
  cancelled: { label: 'Bekor qilindi', color: 'var(--color-danger)' },
}

const daysLeft = (isoDate) => {
  if (!isoDate) return null
  const diff = new Date(isoDate).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

const Payment = () => {
  const { user } = useAuth()
  const { myPayments, fetchMyPayments } = useApp()
  const [selectedTier, setSelectedTier] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    setLoading(true)
    fetchMyPayments()
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user]) // eslint-disable-line

  const isSubscribed = user?.plan === 'student' || user?.plan === 'premium'
  const remaining = isSubscribed ? daysLeft(user?.planExpiresAt) : null

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, color: 'var(--color-text)', marginBottom: 4 }}>
          💳 To'lov
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          Obuna muddatini tanlang — barchasida imkoniyat bir xil, faqat narx va davomiylik farqlanadi
        </p>
      </div>

      {/* Faol obuna holati */}
      {isSubscribed && (
        <div className="edu-card" style={{
          display: 'flex', alignItems: 'center', gap: 12,
          borderColor: 'var(--color-accent)', background: 'rgba(34,197,94,0.06)',
        }}>
          <Clock size={20} style={{ color: 'var(--color-accent)', flexShrink: 0 }} />
          <div>
            <p style={{ margin: 0, fontWeight: 700, color: 'var(--color-text)', fontSize: 14 }}>
              Obunangiz faol ✅
            </p>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)' }}>
              {remaining !== null
                ? `${remaining} kun qoldi${user?.planExpiresAt ? ` (${new Date(user.planExpiresAt).toLocaleDateString('uz-UZ')} gacha)` : ''}`
                : 'Muddatsiz'}
            </p>
          </div>
        </div>
      )}

      {/* Tiers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
        {tiers.map(tier => (
          <div key={tier.id} className="edu-card" style={{
            position: 'relative', overflow: 'hidden',
            borderColor: tier.badge ? tier.color : 'var(--color-border)',
            boxShadow: tier.badge ? `0 0 24px ${tier.color}22` : 'none',
          }}>
            {tier.badge && (
              <div style={{
                position: 'absolute', top: 0, right: 0,
                background: tier.color, color: '#fff',
                fontSize: 10, fontWeight: 700, padding: '4px 14px',
                borderBottomLeftRadius: 10, fontFamily: 'DM Sans',
              }}>
                {tier.badge}
              </div>
            )}

            <p style={{ color: tier.color, fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 800, margin: '0 0 4px' }}>
              {tier.name}
            </p>
            <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 32, fontWeight: 800, color: 'var(--color-text)', margin: '0 0 20px' }}>
              {tier.price.toLocaleString()}
              <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--color-text-muted)' }}> so'm</span>
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
              {tier.features.map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Check size={14} color="var(--color-accent)" strokeWidth={3} />
                  <span style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{f}</span>
                </div>
              ))}
            </div>

            <button className="edu-btn edu-btn-accent" onClick={() => setSelectedTier(tier)}
              style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
              Sotib olish
            </button>
          </div>
        ))}
      </div>

      {/* Payment history */}
      <div className="edu-card">
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, color: 'var(--color-text)', marginBottom: 16 }}>
          📋 To'lov tarixi
        </h2>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 30 }}>
            <Loader2 size={24} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
          </div>
        ) : myPayments.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, textAlign: 'center', padding: '20px 0' }}>
            Hozircha to'lovlar yo'q
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'DM Sans', fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Sana', 'Nima', 'Miqdor', 'Holat'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 12, fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myPayments.map(p => {
                  const meta = statusMeta[p.status] || statusMeta.pending
                  const date = p.created_at ? new Date(p.created_at).toLocaleDateString('uz-UZ') : '—'
                  const label = p.kind === 'course'
                    ? `📦 ${p.course_title || 'Kurs'}`
                    : (p.duration_name || p.plan_name || p.plan || '—')
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '10px 12px', color: 'var(--color-text-muted)' }}>{date}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--color-text)', fontWeight: 600 }}>{label}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--color-accent)', fontWeight: 700 }}>
                        {Number(p.amount || 0).toLocaleString()} so'm
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{ background: meta.color + '22', color: meta.color, fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999 }}>
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedTier && (
        <PaymentModal
          item={{ kind: 'subscription', duration: selectedTier.id, name: selectedTier.name, price: selectedTier.price }}
          onClose={() => {
            setSelectedTier(null)
            fetchMyPayments()
          }}
        />
      )}
    </div>
  )
}

export default Payment
