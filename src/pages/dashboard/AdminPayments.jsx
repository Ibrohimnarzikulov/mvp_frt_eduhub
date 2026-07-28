import React, { useEffect, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { CreditCard, Loader2, Check, X, Image as ImageIcon } from 'lucide-react'
import toast from 'react-hot-toast'

const statusTabs = [
  { key: 'pending',   label: 'Kutilmoqda' },
  { key: 'confirmed', label: 'Tasdiqlangan' },
  { key: 'rejected',  label: 'Rad etilgan' },
]

const AdminPayments = () => {
  const { adminPayments, fetchAdminPayments, confirmPayment, rejectPayment } = useApp()
  const [tab, setTab] = useState('pending')
  const [loading, setLoading] = useState(true)
  const [actingId, setActingId] = useState(null)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    setLoading(true)
    fetchAdminPayments(tab).finally(() => setLoading(false))
  }, [tab]) // eslint-disable-line

  const handleAction = async (payment, action) => {
    setActingId(payment.id)
    const fn = action === 'confirm' ? confirmPayment : rejectPayment
    const res = await fn(payment.id)
    setActingId(null)
    if (res.error) {
      toast.error(res.error)
    } else {
      const what = payment.kind === 'course' ? `"${payment.course_title}" kursi` : `${payment.duration_name} obunasi`
      toast.success(
        action === 'confirm'
          ? `Tasdiqlandi — @${payment.user?.username} endi ${what} egasi`
          : `Rad etildi — @${payment.user?.username}`
      )
    }
  }

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 className="text-2xl md:text-5xl font-extrabold font-syne text-text mb-1">
          💳 To'lovlar
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          Foydalanuvchi to'lovlarini tasdiqlash yoki rad etish
        </p>
      </div>

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--color-surface)', borderRadius: 12, padding: 4, width: 'fit-content', border: '1px solid var(--color-border)' }}>
        {statusTabs.map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding: '8px 20px', borderRadius: 8, fontFamily: 'DM Sans, sans-serif',
            fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer',
            background: tab === key ? 'var(--color-accent)' : 'transparent',
            color: tab === key ? '#fff' : 'var(--color-text-muted)',
            transition: 'all 0.2s ease',
          }}>{label}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
          <Loader2 size={28} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
        </div>
      ) : adminPayments.length === 0 ? (
        <div className="edu-card" style={{ textAlign: 'center', padding: 48 }}>
          <CreditCard size={36} style={{ color: 'var(--color-text-muted)', marginBottom: 12 }} />
          <p style={{ color: 'var(--color-text)', fontSize: 16, margin: '0 0 6px' }}>
            {statusTabs.find(t => t.key === tab)?.label} to'lovlar yo'q
          </p>
        </div>
      ) : (
        <div className="edu-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'DM Sans, sans-serif', fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Foydalanuvchi', 'Tarif', 'Miqdor', 'Chek', 'Sana', tab === 'pending' ? 'Amal' : 'Izoh'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {adminPayments.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <p style={{ margin: 0, fontWeight: 600, color: 'var(--color-text)' }}>{p.user?.full_name || p.user?.username}</p>
                      <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-muted)' }}>@{p.user?.username}</p>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--color-text)' }}>
                      {p.kind === 'course' ? `📦 ${p.course_title || 'Kurs'}` : (p.duration_name || p.plan_name || p.plan)}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--color-accent)', fontWeight: 700 }}>
                      {Number(p.amount || 0).toLocaleString()} so'm
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {p.screenshot ? (
                        <button onClick={() => setPreview(p.screenshot)}
                          style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: '1px solid var(--color-border)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: 'var(--color-accent)', fontSize: 12 }}>
                          <ImageIcon size={14} /> Ko'rish
                        </button>
                      ) : (
                        <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)', fontSize: 12, whiteSpace: 'nowrap' }}>
                      {p.created_at ? new Date(p.created_at).toLocaleDateString('uz-UZ') : '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {tab === 'pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => handleAction(p, 'confirm')} disabled={actingId === p.id}
                            className="edu-btn edu-btn-accent" style={{ fontSize: 12, padding: '6px 12px', gap: 4 }}>
                            {actingId === p.id ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                            Tasdiqlash
                          </button>
                          <button onClick={() => handleAction(p, 'reject')} disabled={actingId === p.id}
                            className="edu-btn edu-btn-outline" style={{ fontSize: 12, padding: '6px 12px', gap: 4, color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}>
                            <X size={13} /> Rad etish
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>{p.admin_note || '—'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Chek rasmi modal */}
      {preview && (
        <div
          className="fixed inset-0 z-[1000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setPreview(null)}
        >
          <div style={{ maxWidth: '90vw', maxHeight: '90vh', position: 'relative' }}>
            <button onClick={() => setPreview(null)}
              style={{ position: 'absolute', top: -36, right: 0, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
              <X size={24} />
            </button>
            <img src={preview} alt="To'lov cheki" style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: 12, display: 'block' }} />
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPayments
