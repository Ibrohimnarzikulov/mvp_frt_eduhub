import React, { useState } from 'react'
import { X, Copy, Check } from 'lucide-react'
import FileUpload from './FileUpload'
import { useApp } from '../context/AppContext'
import toast from 'react-hot-toast'

const CARD_NUMBER = '4097 8402 0710 8361'

/**
 * `item` shakli:
 *  - Obuna: { kind: 'subscription', duration: 'week'|'month'|'year', name, price }
 *  - Kurs:  { kind: 'course', courseId: <id>, name, price }
 */
const PaymentModal = ({ item, onClose }) => {
  const { submitPayment } = useApp()
  const [file, setFile]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied]   = useState(false)

  const copyCard = () => {
    navigator.clipboard.writeText(CARD_NUMBER.replace(/\s/g, ''))
    setCopied(true)
    toast.success('Nusxa olindi!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSubmit = async () => {
    if (!file) { toast.error('Iltimos, chekni yuklang'); return }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('kind', item.kind)
      if (item.kind === 'course') {
        fd.append('course', item.courseId)
      } else {
        fd.append('duration', item.duration)
      }
      fd.append('amount', String(item.price))
      fd.append('screenshot', file)

      const res = await submitPayment(fd)
      if (res.error) {
        toast.error(typeof res.error === 'string' ? res.error : "To'lov yuborib bo'lmadi")
      } else {
        toast.success("To'lov so'rovi yuborildi! ✅")
        onClose()
      }
    } catch (e) {
      toast.error("Xatolik yuz berdi: " + (e?.message || ''))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/70 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="edu-card fade-in w-full md:max-w-[480px] relative rounded-b-none md:rounded-xl"
        style={{
          maxHeight: '90vh',
          overflowY: 'auto',
          paddingBottom: 'calc(16px + env(safe-area-inset-bottom))'
        }}
      >
        <div className="w-12 h-1.5 bg-border rounded-full mx-auto mb-6 md:hidden" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 md:top-6 md:right-6 text-text-muted hover:text-text transition-colors"
        >
          <X size={20} />
        </button>

        <h2 className="font-syne text-xl md:text-2xl mb-6 text-text font-bold">
          💳 To'lov
        </h2>

        {/* Card display */}
        <div className="bg-gradient-to-br from-green-600 to-green-950 rounded-2xl p-5 md:p-6 mb-5 relative overflow-hidden shadow-lg">
          <div className="absolute -top-5 -right-5 w-24 h-24 bg-white/5 rounded-full" />
          <div className="absolute -bottom-8 -left-5 w-32 h-32 bg-white/5 rounded-full" />
          <p className="text-white/60 text-[10px] uppercase tracking-wider mb-2 font-dm">Karta raqami</p>
          <p className="text-white text-lg md:text-xl tracking-[0.2em] font-dm font-bold mb-4">{CARD_NUMBER}</p>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-white/60 text-[9px] uppercase tracking-wider mb-1">TO'LOV MIQDORI</p>
              <p className="text-white text-base md:text-xl font-bold font-syne">
                {item.price.toLocaleString()} so'm
              </p>
            </div>
            <p className="text-white/40 text-[10px] font-dm">EduHub</p>
          </div>
        </div>

        <button
          onClick={copyCard}
          className="edu-btn edu-btn-outline w-full mb-5 justify-center"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Nusxalandi!' : '📋 Nusxa olish'}
        </button>

        <div className="mb-5">
          <label className="text-text-muted text-xs block mb-2 px-1">
            To'lov chekini yuklang (rasm)
          </label>
          <FileUpload
            accept="image/*"
            label="Chek rasmini yuklash"
            onChange={setFile}
          />
        </div>

        <div className="p-3 bg-surface rounded-xl mb-6 text-xs md:text-sm">
          <p className="text-text-muted m-0">
            📦 {item.kind === 'course' ? 'Kurs' : 'Tarif'}: <strong className="text-accent">{item.name}</strong>
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="edu-btn edu-btn-accent w-full justify-center py-4 text-base font-bold"
          style={{ opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Yuborilmoqda...' : "To'lovni tasdiqlash"}
        </button>
      </div>
    </div>
  )
}

export default PaymentModal
