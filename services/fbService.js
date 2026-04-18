const axios = require("axios");
const FB_BASE = "https://graph.facebook.com/v19.0";

const fbApi = axios.create({
  baseURL: FB_BASE,
  timeout: 10000,
});

function token() {
  return process.env.FB_PAGE_ACCESS_TOKEN || "";
}

async function fetchPageInfo(pageId) {
  const { data } = await fbApi.get(`/${pageId}`, {
    params: { fields: "id,name,followers_count,description,about", access_token: token() }
  });
  return data;
}
async function fetchPagePosts(pageId, limit = 10, after = null) {
  const params = { fields: "id,message,permalink_url,created_time", limit, access_token: token() };
  if (after) params.after = after;
  const { data } = await fbApi.get(`/${pageId}/posts`, { params });
  return data;
}
async function createPagePost(pageId, payload) {
  const { data } = await fbApi.post(`/${pageId}/feed`, { ...payload, access_token: token() });
  return data;
}
async function deletePost(postId) {
  const { data } = await fbApi.delete(`/${postId}`, { params: { access_token: token() } });
  return data;
}
async function fetchPostComments(postId, limit = 20) {
  const { data } = await fbApi.get(`/${postId}/comments`, {
    params: { fields: "id,message,created_time", limit, access_token: token() }
  });
  return data;
}
async function fetchPostLikes(postId, limit = 50) {
  const { data } = await fbApi.get(`/${postId}/likes`, {
    params: { fields: "id,name", limit, access_token: token() }
  });
  return data;
}
async function fetchPageInsights(pageId, period = "day") {
  const { data } = await fbApi.get(`/${pageId}/insights`, {
    params: { metric: "page_impressions,page_engaged_users,page_fan_adds", period, access_token: token() }
  });
  return data;
}

module.exports = { fetchPageInfo, fetchPagePosts, createPagePost, deletePost, fetchPostComments, fetchPostLikes, fetchPageInsights };
