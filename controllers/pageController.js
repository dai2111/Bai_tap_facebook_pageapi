// ============================================================
//  PAGE CONTROLLER
//  Logic xử lý cho từng endpoint
//  Ưu tiên: gọi Facebook Graph API → fallback về in-memory DB
// ============================================================
const { db, generateId, saveDb } = require("../db/inMemoryDb");
const fb = require("../services/fbService");

const USE_FACEBOOK_API = process.env.USE_FACEBOOK_API === "true";

// ── Helper response ───────────────────────────────────────
const ok = (res, data, meta = {}) =>
  res.status(200).json({ success: true, data, ...meta });

const created = (res, data) =>
  res.status(201).json({ success: true, data });

const notFound = (res, msg = "Not found") =>
  res.status(404).json({ success: false, error: msg });

const serverError = (res, err) => {
  console.error("❌ Error:", err?.response?.data || err.message);
  res.status(500).json({
    success: false,
    error: err?.response?.data?.error?.message || err.message,
  });
};

// ============================================================
// GET /api/page/:pageId
// Trả về thông tin cơ bản của Page
// ============================================================
exports.getPage = async (req, res) => {
  const { pageId } = req.params;

  try {
    if (USE_FACEBOOK_API) {
      const data = await fb.fetchPageInfo(pageId);
      // Lưu cache vào in-memory
      db.pages[pageId] = { ...db.pages[pageId], ...data };
      return ok(res, data, { source: "facebook" });
    }

    // In-memory fallback
    const page = db.pages[pageId];
    if (!page) return notFound(res, `Page ${pageId} không tồn tại trong DB`);
    return ok(res, page, { source: "local" });
  } catch (err) {
    // Nếu FB API lỗi → fallback local
    const page = db.pages[pageId];
    if (page) return ok(res, page, { source: "local_fallback" });
    return serverError(res, err);
  }
};

// ============================================================
// GET /api/page/:pageId/posts
// Lấy danh sách bài viết của Page
// ============================================================
exports.getPagePosts = async (req, res) => {
  const { pageId } = req.params;
  const { limit = 10, after } = req.query;

  try {
    if (USE_FACEBOOK_API) {
      const data = await fb.fetchPagePosts(pageId, Number(limit), after);
      return ok(res, data, { source: "facebook" });
    }

    // In-memory: lọc theo pageId
    const posts = Object.values(db.posts)
      .filter((p) => p.page_id === pageId)
      .sort((a, b) => new Date(b.created_time) - new Date(a.created_time))
      .slice(0, Number(limit));

    return ok(res, { posts, total: posts.length }, { source: "local" });
  } catch (err) {
    const posts = Object.values(db.posts).filter((p) => p.page_id === pageId);
    if (posts.length) return ok(res, { posts }, { source: "local_fallback" });
    return serverError(res, err);
  }
};

// ============================================================
// POST /api/page/:pageId/posts
// Tạo bài viết mới trên Page
// Body: { message, link?, published? }
// ============================================================
exports.createPost = async (req, res) => {
  const { pageId } = req.params;
  const { message, link, published = true } = req.body;

  if (!message || message.trim() === "") {
    return res.status(400).json({
      success: false,
      error: "Trường 'message' không được để trống",
    });
  }

  try {
    if (USE_FACEBOOK_API) {
      const payload = { message, published };
      if (link) payload.link = link;
      const fbResult = await fb.createPagePost(pageId, payload);

      // Lưu vào in-memory
      const newPost = {
        id: fbResult.id,
        page_id: pageId,
        message,
        link: link || null,
        story: null,
        full_picture: null,
        permalink_url: `https://www.facebook.com/${fbResult.id}`,
        created_time: new Date().toISOString(),
        updated_time: new Date().toISOString(),
        like_count: 0,
        comment_count: 0,
        share_count: 0,
      };
      db.posts[fbResult.id] = newPost;
      saveDb(db);
      return created(res, { ...newPost, source: "facebook" });
    }

    // In-memory: tạo post giả
    const postId = `${pageId}_${generateId("post")}`;
    const newPost = {
      id: postId,
      page_id: pageId,
      message,
      link: link || null,
      story: null,
      full_picture: null,
      permalink_url: `https://www.facebook.com/permalink/${postId}`,
      created_time: new Date().toISOString(),
      updated_time: new Date().toISOString(),
      like_count: 0,
      comment_count: 0,
      share_count: 0,
    };
    db.posts[postId] = newPost;
    db.comments[postId] = [];
    db.likes[postId] = [];
    saveDb(db);

    return created(res, { ...newPost, source: "local" });
  } catch (err) {
    // Fallback: tạo local post dù Facebook API lỗi
    const postId = `${pageId}_${generateId("post")}`;
    const newPost = {
      id: postId,
      page_id: pageId,
      message,
      link: link || null,
      story: null,
      full_picture: null,
      permalink_url: `https://www.facebook.com/permalink/${postId}`,
      created_time: new Date().toISOString(),
      updated_time: new Date().toISOString(),
      like_count: 0,
      comment_count: 0,
      share_count: 0,
    };
    db.posts[postId] = newPost;
    db.comments[postId] = [];
    db.likes[postId] = [];
    saveDb(db);
    return created(res, { ...newPost, source: "local_fallback" });
  }
};

// ============================================================
// DELETE /api/page/post/:postId
// Xoá bài viết theo postId
// ============================================================
exports.deletePost = async (req, res) => {
  const { postId } = req.params;

  try {
    if (USE_FACEBOOK_API) {
      const result = await fb.deletePost(postId);
      // Xoá trong local cache
      delete db.posts[postId];
      delete db.comments[postId];
      delete db.likes[postId];
      return ok(res, { deleted: true, post_id: postId, ...result }, { source: "facebook" });
    }

    // In-memory
    if (!db.posts[postId]) return notFound(res, `Post ${postId} không tồn tại`);
    delete db.posts[postId];
    delete db.comments[postId];
    delete db.likes[postId];
    saveDb(db);
    return ok(res, { deleted: true, post_id: postId }, { source: "local" });
  } catch (err) {
    // Thử xoá local dù FB API lỗi
    if (db.posts[postId]) {
      delete db.posts[postId];
      saveDb(db);
      return ok(res, { deleted: true, post_id: postId }, { source: "local_fallback" });
    }
    return serverError(res, err);
  }
};

// ============================================================
// GET /api/page/post/:postId/comments
// Lấy danh sách bình luận của bài viết
// ============================================================
exports.getPostComments = async (req, res) => {
  const { postId } = req.params;
  const { limit = 20 } = req.query;

  try {
    if (USE_FACEBOOK_API) {
      const data = await fb.fetchPostComments(postId, Number(limit));
      return ok(res, data, { source: "facebook" });
    }

    const comments = db.comments[postId];
    if (comments === undefined)
      return notFound(res, `Không tìm thấy comments cho post ${postId}`);

    return ok(
      res,
      {
        comments: comments.slice(0, Number(limit)),
        total: comments.length,
        post_id: postId,
      },
      { source: "local" }
    );
  } catch (err) {
    const comments = db.comments[postId];
    if (comments)
      return ok(res, { comments, total: comments.length }, { source: "local_fallback" });
    return serverError(res, err);
  }
};

// ============================================================
// GET /api/page/post/:postId/likes
// Lấy danh sách người đã like bài viết
// ============================================================
exports.getPostLikes = async (req, res) => {
  const { postId } = req.params;
  const { limit = 50 } = req.query;

  try {
    if (USE_FACEBOOK_API) {
      const data = await fb.fetchPostLikes(postId, Number(limit));
      return ok(res, data, { source: "facebook" });
    }

    const likes = db.likes[postId];
    if (likes === undefined)
      return notFound(res, `Không tìm thấy likes cho post ${postId}`);

    return ok(
      res,
      {
        likes: likes.slice(0, Number(limit)),
        total: likes.length,
        post_id: postId,
      },
      { source: "local" }
    );
  } catch (err) {
    const likes = db.likes[postId];
    if (likes)
      return ok(res, { likes, total: likes.length }, { source: "local_fallback" });
    return serverError(res, err);
  }
};

// ============================================================
// GET /api/page/:pageId/insights
// Lấy thống kê (insights) của Page
// Query: ?period=day|week|month  (mặc định: day)
// ============================================================
exports.getPageInsights = async (req, res) => {
  const { pageId } = req.params;
  const { period = "day" } = req.query;

  const validPeriods = ["day", "week", "days_28", "month", "lifetime"];
  if (!validPeriods.includes(period)) {
    return res.status(400).json({
      success: false,
      error: `period không hợp lệ. Dùng: ${validPeriods.join(", ")}`,
    });
  }

  try {
    if (USE_FACEBOOK_API) {
      const data = await fb.fetchPageInsights(pageId, period);
      // Cập nhật local cache
      db.insights[pageId] = {
        page_id: pageId,
        period,
        generated_at: new Date().toISOString(),
        raw: data,
      };
      return ok(res, data, { source: "facebook" });
    }

    // In-memory
    const insights = db.insights[pageId];
    if (!insights)
      return notFound(res, `Không có insights cho page ${pageId}`);

    return ok(
      res,
      { ...insights, period, generated_at: new Date().toISOString() },
      { source: "local" }
    );
  } catch (err) {
    const insights = db.insights[pageId];
    if (insights) return ok(res, insights, { source: "local_fallback" });
    return serverError(res, err);
  }
};