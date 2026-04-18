// ============================================================
//  ROUTES – Page API
//  Tất cả 7 endpoints đúng như yêu cầu đề bài
// ============================================================
const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/pageController");

// ── GET  /api/page/:pageId           → thông tin Page
router.get("/page/:pageId", ctrl.getPage);

// ── GET  /api/page/:pageId/posts     → danh sách bài viết
router.get("/page/:pageId/posts", ctrl.getPagePosts);

// ── POST /api/page/:pageId/posts     → tạo bài viết mới
router.post("/page/:pageId/posts", ctrl.createPost);

// ── GET  /api/page/:pageId/insights  → thống kê Page
router.get("/page/:pageId/insights", ctrl.getPageInsights);

// ── DELETE /api/page/post/:postId    → xoá bài viết
// ⚠️  Phải đặt TRƯỚC /:pageId/... để Express không nhầm "post" là pageId
router.delete("/page/post/:postId", ctrl.deletePost);

// ── GET  /api/page/post/:postId/comments → bình luận
router.get("/page/post/:postId/comments", ctrl.getPostComments);

// ── GET  /api/page/post/:postId/likes    → lượt thích
router.get("/page/post/:postId/likes", ctrl.getPostLikes);

module.exports = router;