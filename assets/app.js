const endpoints = {
  me: "/.netlify/functions/me",
  login: "/.netlify/functions/login",
  signup: "/.netlify/functions/signup",
  logout: "/.netlify/functions/logout",
  files: "/.netlify/functions/files",
  upload: "/.netlify/functions/upload",
  deleteFile: "/.netlify/functions/delete-file",
  file: "/.netlify/functions/file"
};

const state = {
  user: null,
  files: []
};

const authPanel = document.getElementById("authPanel");
const workspacePanel = document.getElementById("workspacePanel");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const uploadForm = document.getElementById("uploadForm");
const logoutButton = document.getElementById("logoutButton");
const searchInput = document.getElementById("searchInput");
const userSummary = document.getElementById("userSummary");
const fileGrid = document.getElementById("fileGrid");
const emptyState = document.getElementById("emptyState");
const toast = document.getElementById("toast");
const heroFileCount = document.getElementById("heroFileCount");
const themeToggle = document.getElementById("themeToggle");

const themeKey = "studyvault-theme";

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.style.borderColor = isError ? "rgba(141, 76, 73, 0.3)" : "";
  toast.classList.remove("is-hidden");
  clearTimeout(showToast.timeoutId);
  showToast.timeoutId = setTimeout(() => toast.classList.add("is-hidden"), 3200);
}

function setTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem(themeKey, theme);
  themeToggle.textContent = theme === "night" ? "Switch to light theme" : "Switch to calm night theme";
}

function applySavedTheme() {
  setTheme(localStorage.getItem(themeKey) || "day");
}

function formatSize(sizeBytes) {
  const units = ["B", "KB", "MB", "GB"];
  let size = sizeBytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return unitIndex === 0 ? `${Math.round(size)} ${units[unitIndex]}` : `${size.toFixed(1)} ${units[unitIndex]}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function switchToTab(tabName) {
  document.querySelectorAll(".tab-button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.tab === tabName);
  });
  loginForm.classList.toggle("is-active", tabName === "login");
  signupForm.classList.toggle("is-active", tabName === "signup");
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    credentials: "include",
    ...options
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === "string" ? payload : payload.error || "Request failed";
    throw new Error(message);
  }

  return payload;
}

function renderFiles() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = state.files.filter((file) => {
    const haystack = [
      file.title,
      file.subject,
      file.examType,
      file.notes,
      file.originalName,
      ...(file.tags || [])
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });

  heroFileCount.textContent = String(state.files.length);

  if (state.files.length === 0) {
    fileGrid.innerHTML = "";
    emptyState.classList.remove("is-hidden");
    return;
  }

  if (filtered.length === 0) {
    emptyState.classList.add("is-hidden");
    fileGrid.innerHTML = `
      <div class="empty-state">
        <h3>No matching files</h3>
        <p>Try a simpler search term or upload a new file.</p>
      </div>
    `;
    return;
  }

  emptyState.classList.add("is-hidden");
  fileGrid.innerHTML = filtered
    .map((file) => {
      const tagsMarkup = (file.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("") || "<span class=\"tag\">No tags</span>";
      const uploadedAt = new Date(file.uploadedAt).toLocaleString();
      const previewLabel = file.canPreview ? "Preview" : "Open";

      return `
        <article class="file-card">
          <div class="file-top">
            <div>
              <p class="file-type">${escapeHtml(file.subject)} • ${escapeHtml(file.examType)}</p>
              <h3>${escapeHtml(file.title)}</h3>
            </div>
            <span>${escapeHtml(formatSize(file.sizeBytes))}</span>
          </div>
          <p class="file-name">${escapeHtml(file.originalName)}</p>
          <p class="file-note">${escapeHtml(file.notes || "No notes added for this file.")}</p>
          <div class="tag-row">${tagsMarkup}</div>
          <div class="file-meta">
            <span>${escapeHtml(uploadedAt)}</span>
            <span>${escapeHtml(file.mimeType)}</span>
          </div>
          <div class="card-actions">
            <a class="action-link" href="${endpoints.file}?id=${encodeURIComponent(file.id)}&mode=preview" target="_blank" rel="noreferrer">${previewLabel}</a>
            <a class="action-link" href="${endpoints.file}?id=${encodeURIComponent(file.id)}&mode=download">Download</a>
            <button class="danger-button" type="button" data-delete-id="${escapeHtml(file.id)}">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll("[data-delete-id]").forEach((button) => {
    button.addEventListener("click", async () => {
      const fileId = button.getAttribute("data-delete-id");
      if (!confirm("Delete this file permanently?")) return;

      try {
        await request(endpoints.deleteFile, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: fileId })
        });
        state.files = state.files.filter((file) => file.id !== fileId);
        renderFiles();
        showToast("File deleted");
      } catch (error) {
        showToast(error.message, true);
      }
    });
  });
}

async function loadFiles() {
  const payload = await request(endpoints.files);
  state.files = payload.files || [];
  renderFiles();
}

function updateAuthView() {
  const isLoggedIn = Boolean(state.user);
  authPanel.classList.toggle("is-hidden", isLoggedIn);
  workspacePanel.classList.toggle("is-hidden", !isLoggedIn);

  if (isLoggedIn) {
    userSummary.textContent = `${state.user.email} • private lifetime library`;
  } else {
    heroFileCount.textContent = "0";
    emptyState.classList.remove("is-hidden");
  }
}

async function loadSession() {
  try {
    const payload = await request(endpoints.me);
    state.user = payload.user;
    updateAuthView();
    await loadFiles();
  } catch {
    state.user = null;
    state.files = [];
    updateAuthView();
    renderFiles();
  }
}

async function handleAuthSubmit(event, endpoint, successMessage, afterSuccess) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const payload = Object.fromEntries(formData.entries());

  try {
    const response = await request(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    showToast(response.message || successMessage);
    if (afterSuccess) await afterSuccess(response);
  } catch (error) {
    showToast(error.message, true);
  }
}

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => switchToTab(button.dataset.tab));
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.dataset.theme === "night" ? "day" : "night";
  setTheme(nextTheme);
});

loginForm.addEventListener("submit", (event) =>
  handleAuthSubmit(event, endpoints.login, "Logged in", async () => {
    loginForm.reset();
    await loadSession();
  })
);

signupForm.addEventListener("submit", (event) =>
  handleAuthSubmit(event, endpoints.signup, "Account created", async () => {
    signupForm.reset();
    switchToTab("login");
  })
);

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const selectedFile = uploadForm.elements.studyFile?.files?.[0];

  if (!selectedFile) {
    showToast("Please choose a file to upload.", true);
    return;
  }

  if (selectedFile.size > 4 * 1024 * 1024) {
    showToast("Please upload a file smaller than 4 MB for this Netlify version.", true);
    return;
  }

  try {
    const response = await fetch(endpoints.upload, {
      method: "POST",
      body: new FormData(uploadForm),
      credentials: "include"
    });
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || "Upload failed");
    }

    uploadForm.reset();
    showToast(payload.message || "File uploaded");
    await loadFiles();
  } catch (error) {
    showToast(error.message, true);
  }
});

logoutButton.addEventListener("click", async () => {
  try {
    await request(endpoints.logout, { method: "POST" });
    state.user = null;
    state.files = [];
    updateAuthView();
    renderFiles();
    showToast("Logged out");
  } catch (error) {
    showToast(error.message, true);
  }
});

searchInput.addEventListener("input", renderFiles);

applySavedTheme();
switchToTab("login");
loadSession();
