/**
 * Ma'lumot hali kiritilmagan bo'limlar uchun umumiy xabar.
 *
 * Backend bo'sh ro'yxat qaytarganda foydalanuvchi "sayt buzuq" deb
 * o'ylamasligi uchun — kontent tez orada qo'shilishini aytamiz.
 */
const EmptyState = ({ icon = '📭', title, note }) => (
  <div
    className="edu-card"
    style={{ textAlign: 'center', padding: '48px 24px' }}
  >
    <div style={{ fontSize: 44, marginBottom: 14, lineHeight: 1 }}>{icon}</div>

    <p
      style={{
        fontFamily: 'Syne, sans-serif',
        fontSize: 17,
        color: 'var(--color-text)',
        margin: '0 0 8px',
      }}
    >
      {title}
    </p>

    <p style={{ color: 'var(--color-text-muted)', fontSize: 14, margin: 0 }}>
      {note || "Hali qo'shilmagan — tez orada qo'shiladi."}
    </p>
  </div>
)

export default EmptyState
