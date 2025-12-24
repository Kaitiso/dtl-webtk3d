# Hướng dẫn cài môi trường và chạy dự án

Thư mục cùng cấp: `frontend/`, `backend/`, `build/`, `SETUP.md`.

## 1. Yêu cầu
- Node.js >= 18, npm.
- Git.
- Tài khoản Supabase (đã tạo DB + Storage) và các API key cần thiết (Supabase, Meshy, Groq nếu dùng).
- Backend proxy (Express trong `backend/`) để tải GLB qua proxy cho Meshy.

## 2. Cấu hình biến môi trường

### Frontend (`frontend/.env`)
Ví dụ:
```
REACT_APP_SUPABASE_URL=...
REACT_APP_SUPABASE_ANON_KEY=...
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_MESHY_API_KEY=...
REACT_APP_GROQ_API_KEY=...   # nếu dùng fallback
```

### Backend (`backend/.env`)
Ví dụ:
```
PORT=5000
CORS_ORIGIN=http://localhost:3000
```

### Supabase Storage (tóm tắt)
- Bucket `custom-models`, `thumbnails`, `3d-models` có policy: SELECT public; INSERT/UPDATE/DELETE cho authenticated (hoặc anon nếu muốn).
- Đảm bảo upload đúng role để tránh 400 RLS.

## 3. Cài đặt & chạy local

### Frontend
```bash
cd frontend
npm install
npm run dev   # hoặc npm start
```

### Backend (proxy)
```bash
cd backend
npm install
npm run dev   # hoặc npm start
```

Mở FE tại `http://localhost:3000` (hoặc port CRA), backend tại `http://localhost:5000`.


