# 🎓 EduHub Frontend

O'quv platformasi — maktab fanlari va dasturlash kurslari. Vite + React + TailwindCSS asosida qurilgan.

## 🚀 Tez boshlash

```bash
# O'rnatish
npm install

# Development
npm run dev          # http://localhost:5173

# Production build
npm run build        # → dist/

# Production preview
npm run preview      # → dist/ ni serve qiladi
npm run start        # 4173-portda preview
```

## 🔧 Muhit o'zgaruvchilari

`.env` faylida `VITE_API_URL` ko'rsatiladi:

```
VITE_API_URL=/api                              # dev (proxy orqali)
VITE_API_URL=https://api.eduhub.uz/api         # production
```

`vite.config.js` da `/api` → `http://localhost:8000` proxy mavjud.

## 📁 Tuzilma

```
src/
├── api/              # Axios instance + endpointlar
├── components/       # Qayta foydalaniladigan komponentlar
├── context/          # Auth + App state (to'liq API bilan bog'langan)
├── layouts/          # DashboardLayout
├── pages/            # Route sahifalari
│   ├── dashboard/    # Admin, Teacher, Student
│   └── ...
├── schemas/          # Zod validatsiya sxemalari
├── services/         # API export
├── App.jsx           # Router
├── main.jsx          # Entry
└── telegram.js       # Telegram Web App init
```

## ✅ Barcha ma'lumotlar API dan

- Auth (login/register/profile)
- Kurslar va darslar (IT + Maktab)
- Testlar va natijalar
- To'lovlar (FormData bilan)
- Chat (suhbatlar + xabarlar, polling)
- Reyting
- Admin: foydalanuvchilar, statistika

Static data (`src/data/`) olib tashlangan. Mock data yo'q.

## 🌐 Deploy

- **Vercel**: `vercel.json` tayyor — SPA rewrite
- **Static hosting**: `npm run build` → `dist/` ni serve qiling (Nginx bilan `/api` reverse proxy)

```nginx
location / {
  try_files $uri /index.html;
}
location /api/ {
  proxy_pass http://backend:8000/api/;
}
```
