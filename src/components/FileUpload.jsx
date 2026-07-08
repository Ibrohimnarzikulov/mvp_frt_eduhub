import React, { useCallback, useState } from 'react'
import { Upload, X, FileText } from 'lucide-react'

const FileUpload = ({ accept = 'image/*,.pdf,.docx', onChange, label = 'Fayl yuklash' }) => {
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile]         = useState(null)

  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    onChange?.(f)
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }, [])

  const onInputChange = (e) => handleFile(e.target.files[0])

  const clear = (e) => {
    e.stopPropagation()
    setFile(null)
    onChange?.(null)
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      style={{
        border: `2px dashed ${dragOver ? 'var(--color-accent)' : 'var(--color-border)'}`,
        borderRadius: 12,
        padding: '24px',
        textAlign: 'center',
        background: dragOver ? 'rgba(34,197,94,0.05)' : 'var(--color-surface)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        position: 'relative',
      }}
      onClick={() => !file && document.getElementById('file-upload-input').click()}
    >
      <input
        id="file-upload-input"
        type="file"
        accept={accept}
        onChange={onInputChange}
        style={{ display: 'none' }}
      />
      {file ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
          <FileText size={20} color="var(--color-accent)" />
          <span style={{ color: 'var(--color-text)', fontSize: 14 }}>{file.name}</span>
          <button onClick={clear} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)' }}>
            <X size={16} />
          </button>
        </div>
      ) : (
        <div>
          <Upload size={28} style={{ margin: '0 auto 8px', color: 'var(--color-text-muted)' }} />
          <p style={{ color: 'var(--color-text)', fontSize: 14, margin: 0 }}>{label}</p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 4 }}>
            Suring yoki bosing
          </p>
        </div>
      )}
    </div>
  )
}

export default FileUpload
