(function () {
  const refreshMs = 60 * 1000;
  const remoteContentUrl = "";

  const state = {
    content: window.SPACE_CONTENT,
    lastLoadedAt: null
  };

  const elements = {
    lastUpdated: document.querySelector("#last-updated"),
    postCount: document.querySelector("#post-count"),
    syncStatus: document.querySelector("#sync-status"),
    timelineList: document.querySelector("#timeline-list"),
    nowCard: document.querySelector("#now-card"),
    weekKeyword: document.querySelector("#week-keyword"),
    habit: document.querySelector("#habit"),
    studyList: document.querySelector("#study-list"),
    albumList: document.querySelector("#album-list"),
    refreshButton: document.querySelector("#refresh-button")
  };

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function formatDate(value) {
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return new Intl.DateTimeFormat("zh-CN", {
      month: "long",
      day: "numeric",
      weekday: "short"
    }).format(date);
  }

  function formatDateTime(date) {
    return new Intl.DateTimeFormat("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  }

  function render(content) {
    const posts = [...(content.posts || [])].sort((a, b) => b.date.localeCompare(a.date));
    const studies = content.studies || [];
    const albums = content.albums || [];
    const profile = content.profile || {};

    elements.timelineList.innerHTML = posts
      .map(
        (post) => `
          <article class="post">
            <time datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time>
            <div>
              <h3>${escapeHtml(post.title)}</h3>
              <p>${escapeHtml(post.body)}</p>
              <div class="tag-row">
                ${(post.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
              </div>
            </div>
          </article>
        `
      )
      .join("");

    elements.studyList.innerHTML = studies
      .map(
        (item) => `
          <article class="study-item">
            <h3>${escapeHtml(item.title)}</h3>
            <div class="progress" aria-label="${escapeHtml(item.title)}进度 ${item.progress}%">
              <span style="width: ${Math.max(0, Math.min(100, Number(item.progress) || 0))}%"></span>
            </div>
            <p>${escapeHtml(item.note)}</p>
          </article>
        `
      )
      .join("");

    elements.albumList.innerHTML = albums
      .map(
        (item) => `
          <article class="album-item">
            <div class="album-image" style="--album-bg: ${escapeHtml(item.color)}"></div>
            <p>${escapeHtml(item.title)}</p>
          </article>
        `
      )
      .join("");

    elements.nowCard.innerHTML = `<p>${escapeHtml(profile.now || "今天还没有更新状态。")}</p>`;
    elements.weekKeyword.textContent = profile.weekKeyword || "记录";
    elements.habit.textContent = profile.habit || "坚持";
    elements.postCount.textContent = `${posts.length} 条`;
    elements.lastUpdated.textContent = posts[0] ? posts[0].date : "暂无内容";
  }

  async function loadRemoteContent() {
    if (!remoteContentUrl) {
      return window.SPACE_CONTENT;
    }

    const response = await fetch(`${remoteContentUrl}?t=${Date.now()}`, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`内容源返回 ${response.status}`);
    }

    return response.json();
  }

  async function refresh() {
    elements.syncStatus.textContent = "同步中";
    try {
      state.content = await loadRemoteContent();
      state.lastLoadedAt = new Date();
      render(state.content);
      elements.syncStatus.textContent = `${formatDateTime(state.lastLoadedAt)} 已同步`;
    } catch (error) {
      render(state.content);
      elements.syncStatus.textContent = "使用本地内容";
      console.error(error);
    }
  }

  elements.refreshButton.addEventListener("click", refresh);
  refresh();
  window.setInterval(refresh, refreshMs);
})();
