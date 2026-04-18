// ============================================================
//  IN-MEMORY DATABASE WITH FILE PERSISTENCE
//  Dữ liệu được lưu vào db.json - không mất khi restart
// ============================================================

const fs = require("fs");
const path = require("path");

const DB_FILE = path.join(__dirname, "db.json");

const defaultDb = {
  // ── Pages ──────────────────────────────────────────────────
  pages: {
    // Ví dụ seed data – thay pageId thật vào đây
    "123456789": {
      id: "123456789",
      name: "My Facebook Page",
      category: "Software",
      about: "Trang demo tích hợp Facebook Graph API",
      fan_count: 1024,
      followers_count: 980,
      website: "https://example.com",
      created_at: new Date("2024-01-01").toISOString(),
    },
    "1015767288294854": {
      id: "1015767288294854",
      name: "Apitest",
      followers_count: 0,
      about: "Page ID: 61570796855521",
      description: "Test page for API",
      created_at: new Date("2024-01-01").toISOString(),
    },
  },

  // ── Posts ──────────────────────────────────────────────────
  // key: postId  |  value: post object
  posts: {
    "123456789_001": {
      id: "123456789_001",
      page_id: "123456789",
      message: "Bài viết đầu tiên từ in-memory DB!",
      story: null,
      full_picture: null,
      permalink_url: "https://www.facebook.com/permalink/001",
      created_time: new Date("2024-06-01T08:00:00Z").toISOString(),
      updated_time: new Date("2024-06-01T08:00:00Z").toISOString(),
      like_count: 42,
      comment_count: 5,
      share_count: 3,
    },
    "123456789_002": {
      id: "123456789_002",
      page_id: "123456789",
      message: "Bài viết thứ hai – chào mừng đến với Page API!",
      story: null,
      full_picture: null,
      permalink_url: "https://www.facebook.com/permalink/002",
      created_time: new Date("2024-06-15T10:30:00Z").toISOString(),
      updated_time: new Date("2024-06-15T10:30:00Z").toISOString(),
      like_count: 88,
      comment_count: 12,
      share_count: 7,
    },
  },

  // ── Comments ───────────────────────────────────────────────
  // key: postId  |  value: [] of comment objects
  comments: {
    "123456789_001": [
      {
        id: "cmt_001_a",
        post_id: "123456789_001",
        from: { id: "u_001", name: "Nguyễn Văn A" },
        message: "Bài viết rất hay!",
        created_time: new Date("2024-06-01T09:00:00Z").toISOString(),
        like_count: 2,
      },
      {
        id: "cmt_001_b",
        post_id: "123456789_001",
        from: { id: "u_002", name: "Trần Thị B" },
        message: "Cảm ơn bạn đã chia sẻ!",
        created_time: new Date("2024-06-01T11:00:00Z").toISOString(),
        like_count: 0,
      },
    ],
    "123456789_002": [
      {
        id: "cmt_002_a",
        post_id: "123456789_002",
        from: { id: "u_003", name: "Lê Văn C" },
        message: "Tuyệt vời!",
        created_time: new Date("2024-06-15T12:00:00Z").toISOString(),
        like_count: 5,
      },
    ],
  },

  // ── Likes ──────────────────────────────────────────────────
  // key: postId  |  value: [] of user objects who liked
  likes: {
    "123456789_001": [
      { id: "u_010", name: "Phạm Thị D", pic: null },
      { id: "u_011", name: "Hoàng Văn E", pic: null },
    ],
    "123456789_002": [
      { id: "u_012", name: "Vũ Thị F", pic: null },
      { id: "u_013", name: "Đặng Văn G", pic: null },
      { id: "u_014", name: "Bùi Thị H", pic: null },
    ],
  },

  // ── Insights ───────────────────────────────────────────────
  // key: pageId  |  value: insights snapshot
  insights: {
    "123456789": {
      page_id: "123456789",
      period: "day",
      generated_at: new Date().toISOString(),
      metrics: {
        page_impressions: 4500,
        page_impressions_unique: 3200,
        page_engaged_users: 780,
        page_post_engagements: 620,
        page_fans: 1024,
        page_fan_adds: 15,
        page_fan_removes: 2,
        page_views_total: 1350,
        page_video_views: 210,
      },
    },
    "1015767288294854": {
      page_id: "1015767288294854",
      period: "day",
      generated_at: new Date().toISOString(),
      metrics: {
        page_impressions: 1250,
        page_impressions_unique: 890,
        page_engaged_users: 320,
        page_post_engagements: 185,
        page_fans: 45,
        page_fan_adds: 5,
        page_fan_removes: 0,
        page_views_total: 580,
        page_video_views: 42,
      },
    },
  },
};

// ── Helper: tạo unique ID ──────────────────────────────────
let _counter = 1000;
function generateId(prefix = "local") {
  return `${prefix}_${Date.now()}_${++_counter}`;
}

// Load database from file or create default
function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf8");
      console.log("📂 Loaded database from db.json");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("❌ Error loading db.json:", err.message);
  }
  console.log("📝 Creating new database with default data");
  return JSON.parse(JSON.stringify(defaultDb));
}

// Save database to file
function saveDb(db) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch (err) {
    console.error("❌ Error saving db.json:", err.message);
  }
}

// Initialize database
let db = loadDb();

module.exports = { db, generateId, saveDb };