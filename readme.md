# Facebook Page API Backend

Backend Node.js + Express tích hợp Facebook Graph API với in-memory database.

---

## Cài đặt & Chạy

```bash
# 1. Cài dependencies
npm install

# 2. Tạo file .env
cp .env.example .env
# Mở .env và điền FB_PAGE_ACCESS_TOKEN nếu muốn dùng Facebook thật

# 3. Chạy server (development)
npm run dev

# 3b. Chạy server (production)
npm start
```

Server mặc định chạy tại: **http://localhost:3000**

---

## Hai chế độ hoạt động

| Biến môi trường         | Chế độ                       |
|------------------------|------------------------------|
| `USE_FACEBOOK_API=false` | 💾 In-Memory DB (mặc định)   |
| `USE_FACEBOOK_API=true`  | 🌐 Facebook Graph API thật   |

> **In-Memory DB**: dữ liệu mẫu nằm trong `db/inMemoryDb.js`, dùng để test không cần token.  
> **Facebook API**: cần điền `FB_PAGE_ACCESS_TOKEN` hợp lệ trong `.env`.

---

## Cấu trúc thư mục

```
facebook-page-api/
├── server.js                  # Entry point
├── package.json
├── .env.example               # Mẫu biến môi trường
├── db/
│   └── inMemoryDb.js          # In-memory database (seed data)
├── routes/
│   └── pageRoutes.js          # Định nghĩa 7 routes
├── controllers/
│   └── pageController.js      # Logic xử lý từng endpoint
└── services/
    └── fbService.js           # Gọi Facebook Graph API
```

---

## API Endpoints

### 1. GET `/api/page/{pageId}` – Thông tin Page

```bash
curl http://localhost:3000/api/page/123456789
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "123456789",
    "name": "My Facebook Page",
    "fan_count": 1024,
    "followers_count": 980
  },
  "source": "local"
}
```

---

### 2. GET `/api/page/{pageId}/posts` – Danh sách bài viết

```bash
curl "http://localhost:3000/api/page/123456789/posts?limit=5"
```

**Query params:**
- `limit` – số bài viết (mặc định: 10)
- `after` – cursor phân trang (chỉ dùng với Facebook API)

---

### 3. POST `/api/page/{pageId}/posts` – Tạo bài viết mới

```bash
curl -X POST http://localhost:3000/api/page/123456789/posts \
  -H "Content-Type: application/json" \
  -d '{"message": "Bài viết mới từ API!", "link": "https://example.com"}'
```

**Body (JSON):**
```json
{
  "message": "Nội dung bài viết (bắt buộc)",
  "link": "https://example.com (tùy chọn)",
  "published": true
}
```

---

### 4. DELETE `/api/page/post/{postId}` – Xoá bài viết

```bash
curl -X DELETE http://localhost:3000/api/page/post/123456789_001
```

---

### 5. GET `/api/page/post/{postId}/comments` – Bình luận

```bash
curl "http://localhost:3000/api/page/post/123456789_001/comments?limit=10"
```

---

### 6. GET `/api/page/post/{postId}/likes` – Lượt thích

```bash
curl "http://localhost:3000/api/page/post/123456789_001/likes?limit=20"
```

---

### 7. GET `/api/page/{pageId}/insights` – Thống kê Page

```bash
curl "http://localhost:3000/api/page/123456789/insights?period=day"
```

**Query params:**
- `period` – `day` | `week` | `month` | `days_28` | `lifetime` (mặc định: `day`)

---

## Dữ liệu mẫu (In-Memory DB)

File `db/inMemoryDb.js` chứa sẵn:
- **1 Page**: id = `123456789`
- **2 Posts**: `123456789_001`, `123456789_002`
- **Comments** cho mỗi post
- **Likes** cho mỗi post
- **Insights** cho page

Bạn có thể chỉnh sửa trực tiếp file này để thêm dữ liệu.

---

## Kết nối Facebook API thật

1. Vào [Meta Developer](https://developers.facebook.com/)
2. Chọn App → **Tools → Graph API Explorer**
3. Chọn Page và generate **Page Access Token**
4. Copy token vào `.env`:
   ```
   FB_PAGE_ACCESS_TOKEN=EAABsbCS...
   USE_FACEBOOK_API=true
   ```
5. Restart server: `npm run dev`