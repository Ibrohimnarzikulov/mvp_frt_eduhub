import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import PaymentModal from '../components/PaymentModal'
import { Check, Loader2 } from 'lucide-react'

// Planlar — kelajakda API dan ham keladi
const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    color: 'var(--color-text-muted)',
    features: ['2 ta kurs', 'Basic materiallar', 'Forum kirish', '1-oylik sinov'],
  },
  {
    id: 'student',
    name: 'Student',
    price: 75000,
    color: 'var(--color-accent)',
    features: ['Barcha kurslar', 'Video darslar', 'Testlar', 'Sertifikatlar'],
    popular: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 150000,
    color: 'var(--color-amber)',
    features: ['Barcha kurslar', 'Mentor yordam', 'Shaxsiy dars rejasi', "Prioritet qo'llab-quvvatlash"],
  },
]

const statusMeta = {
  pending:   { label: 'Kutilmoqda',  color: 'var(--color-amber)' },
  confirmed: { label: 'Tasdiqlandi', color: 'var(--color-accent)' },
  approved:  { label: 'Tasdiqlandi', color: 'var(--color-accent)' },
  rejected:  { label: 'Rad etildi',  color: 'var(--color-danger)' },
  cancelled: { label: 'Bekor qilindi', color: 'var(--color-danger)' },
}

const Payment = () => {
  const { user } = useAuth()
  const { myPayments, fetchMyPayments } = useApp()
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    setLoading(true)
    fetchMyPayments()
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user]) // eslint-disable-line

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, color: 'var(--color-text)', marginBottom: 4 }}>
          💳 To'lov
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          Tarif rejangizni tanlang va to'lovni amalga oshiring
        </p>
      </div>

      {/* Plans */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
        {plans.map(plan => (
          <div key={plan.id} className="edu-card" style={{
            position: 'relative', overflow: 'hidden',
            borderColor: plan.popular ? 'var(--color-accent)' : 'var(--color-border)',
            boxShadow: plan.popular ? '0 0 24px rgba(34,197,94,0.12)' : 'none',
          }}>
            {plan.popular && (
              <div style={{
                position: 'absolute', top: 0, right: 0,
                background: 'var(--color-accent)', color: '#fff',
                fontSize: 10, fontWeight: 700, padding: '4px 14px',
                borderBottomLeftRadius: 10, fontFamily: 'DM Sans',
              }}>
                🔥 MASHHUR
              </div>
            )}

            <p style={{ color: plan.color, fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 800, margin: '0 0 4px' }}>
              {plan.name}
            </p>
            <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 32, fontWeight: 800, color: 'var(--color-text)', margin: '0 0 20px' }}>
              {plan.price === 0 ? 'Bepul' : `${plan.price.toLocaleString()}`}
              {plan.price > 0 && <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--color-text-muted)' }}> so'm/oy</span>}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
              {plan.features.map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Check size={14} color="var(--color-accent)" strokeWidth={3} />
                  <span style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{f}</span>
                </div>
              ))}
            </div>

            {user?.plan === plan.id ? (
              <div className="edu-btn" style={{
                background: 'rgba(34,197,94,0.12)', color: 'var(--color-accent)',
                border: '1px solid var(--color-accent)', width: '100%', justifyContent: 'center',
                cursor: 'default', fontSize: 13,
              }}>
                ✅ Joriy tarif
              </div>
            ) : plan.price === 0 ? (
              <div className="edu-btn edu-btn-outline" style={{ width: '100%', justifyContent: 'center', fontSize: 13, cursor: 'default', opacity: 0.6 }}>
                Bepul
              </div>
            ) : (
              <button className="edu-btn edu-btn-accent" onClick={() => setSelectedPlan(plan)}
                style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
                Sotib olish
              </button>
            )}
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
                  {['Sana', 'Tarif', 'Miqdor', 'Holat'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 12, fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myPayments.map(p => {
                  const meta = statusMeta[p.status] || statusMeta.pending
                  const date = p.created_at ? new Date(p.created_at).toLocaleDateString('uz-UZ') : '—'
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '10px 12px', color: 'var(--color-text-muted)' }}>{date}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--color-text)', fontWeight: 600 }}>
                        {p.kind === 'course' ? `📦 ${p.course_title || 'Kurs'}` : (p.plan_name || p.plan || '—')}
                      </td>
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

      {selectedPlan && (
        <PaymentModal
          item={{ kind: 'subscription', plan: selectedPlan.id, name: selectedPlan.name, price: selectedPlan.price }}
          onClose={() => {
            setSelectedPlan(null)
            fetchMyPayments()
          }}
        />
      )}
    </div>
  )
}

export default Payment
