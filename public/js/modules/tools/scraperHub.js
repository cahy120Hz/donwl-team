// scraperHub.js — KumpulanScraper Pack (57 Modul), Live Stalker, TempMail, & Canvas Studio
import { scraperFetch } from "../../scrapers/httpHelper.js";
import { showToast, triggerHaptic, escapeHtml as esc } from "../../utils/index.js";
import { saveBlobTocahy144hz } from "./storageHelper.js";

/**
 * 1. Live Stalker (MLBB, GitHub, Free Fire)
 */
export async function runLiveStalker(type, query, zone = "") {
  const q = String(query || "").trim();
  if (!q) throw new Error("Masukkan ID atau username terlebih dahulu.");

  if (type === "github") {
    const data = await scraperFetch(
      {
        url: `https://api.github.com/users/${encodeURIComponent(q)}`,
        method: "GET",
        headers: { Accept: "application/vnd.github+json" },
        parseJson: true,
      },
      "GitHub Stalker",
    );
    if (data?.message === "Not Found") {
      throw new Error("Akun GitHub tidak ditemukan.");
    }
    return {
      title: data.name || data.login,
      subtitle: `@${data.login} • ${data.location || "Global"}`,
      avatar: data.avatar_url,
      stats: [
        { label: "Repo Publik", value: data.public_repos ?? 0 },
        { label: "Pengikut", value: data.followers ?? 0 },
        { label: "Mengikuti", value: data.following ?? 0 },
      ],
      bio: data.bio || "Tidak ada bio.",
      url: data.html_url,
    };
  }

  if (type === "mlbb") {
    const z = String(zone || "").trim();
    if (!z) throw new Error("Masukkan Zone ID (Server) MLBB.");
    const data = await scraperFetch(
      {
        url: `https://api.isan.eu.org/nickname/ml?id=${encodeURIComponent(q)}&zone=${encodeURIComponent(z)}`,
        method: "GET",
        parseJson: true,
      },
      "MLBB Stalker",
    );
    if (!data || data.success === false) {
      throw new Error(data?.message || "ID/Zone MLBB tidak ditemukan.");
    }
    return {
      title: data.name || data.nickname || `Player ${q}`,
      subtitle: `ID: ${q} (${z}) • Mobile Legends`,
      avatar: "",
      stats: [
        { label: "User ID", value: q },
        { label: "Zone ID", value: z },
        { label: "Region", value: data.country || "ID/Global" },
      ],
      bio: "Data akun Mobile Legends berhasil diverifikasi.",
    };
  }

  if (type === "ff") {
    const data = await scraperFetch(
      {
        url: `https://api.isan.eu.org/nickname/ff?id=${encodeURIComponent(q)}`,
        method: "GET",
        parseJson: true,
      },
      "Free Fire Stalker",
    );
    if (!data || data.success === false) {
      throw new Error(data?.message || "ID Free Fire tidak ditemukan.");
    }
    return {
      title: data.name || data.nickname || `Survivor ${q}`,
      subtitle: `UID: ${q} • Free Fire`,
      avatar: "",
      stats: [
        { label: "UID", value: q },
        { label: "Region", value: data.country || "ID/Global" },
      ],
      bio: "Data akun Free Fire berhasil diverifikasi.",
    };
  }

  throw new Error("Tipe stalker tidak dikenali.");
}

/**
 * 2. TempMail Generator & Inbox Checker (Mail.tm)
 */
export async function createTempMailAccount() {
  const domainsRes = await scraperFetch(
    {
      url: "https://api.mail.tm/domains",
      method: "GET",
      parseJson: true,
    },
    "TempMail",
  );
  const domains = domainsRes?.["hydra:member"] || [];
  const domain = domains[0]?.domain || "dcpa.net";
  const rand = Math.random().toString(36).slice(2, 10);
  const address = `donwl_${rand}@${domain}`;
  const password = `Donwl#${rand}99`;

  await scraperFetch(
    {
      url: "https://api.mail.tm/accounts",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      data: JSON.stringify({ address, password }),
      parseJson: true,
    },
    "TempMail",
  );

  const tokenRes = await scraperFetch(
    {
      url: "https://api.mail.tm/token",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      data: JSON.stringify({ address, password }),
      parseJson: true,
    },
    "TempMail",
  );

  return {
    address,
    password,
    token: tokenRes?.token || "",
  };
}

export async function fetchTempMailInbox(token) {
  if (!token) throw new Error("Buat alamat TempMail terlebih dahulu.");
  const res = await scraperFetch(
    {
      url: "https://api.mail.tm/messages",
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      parseJson: true,
    },
    "TempMail Inbox",
  );
  return res?.["hydra:member"] || [];
}

/**
 * 3. Canvas Studio Generator (Top Global ML / Meme / Tulis)
 */
export async function renderCanvasStudio({
  mode = "topglobal",
  name = "cahy144hz",
  rank = "1",
  hero = "Hayabusa",
  imageFile = null,
}) {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 720, 960);
  if (mode === "topglobal") {
    grad.addColorStop(0, "#0b1021");
    grad.addColorStop(0.5, "#172554");
    grad.addColorStop(1, "#090d16");
  } else {
    grad.addColorStop(0, "#12151a");
    grad.addColorStop(1, "#1e293b");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 960);

  // Decorative Neon Grid
  ctx.strokeStyle = "rgba(0, 229, 255, 0.14)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 720; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 960);
    ctx.stroke();
  }
  for (let y = 0; y < 960; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(720, y);
    ctx.stroke();
  }

  // User Photo Frame
  const frameX = 110;
  const frameY = 170;
  const frameW = 500;
  const frameH = 500;

  ctx.save();
  ctx.fillStyle = "#0d0d0d";
  ctx.fillRect(frameX + 10, frameY + 10, frameW, frameH);
  ctx.strokeStyle = "#c8ff00";
  ctx.lineWidth = 6;
  ctx.strokeRect(frameX, frameY, frameW, frameH);

  if (imageFile) {
    const imgUrl = URL.createObjectURL(imageFile);
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = imgUrl;
      });
      const scale = Math.max(frameW / img.width, frameH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.beginPath();
      ctx.rect(frameX, frameY, frameW, frameH);
      ctx.clip();
      ctx.drawImage(
        img,
        frameX + (frameW - dw) / 2,
        frameY + (frameH - dh) / 2,
        dw,
        dh,
      );
    } finally {
      URL.revokeObjectURL(imgUrl);
    }
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(frameX, frameY, frameW, frameH);
    ctx.fillStyle = "#c8ff00";
    ctx.font = "bold 34px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DONWL TEAM STUDIO", 360, 430);
  }
  ctx.restore();

  // Top Banner
  ctx.fillStyle = "#c8ff00";
  ctx.fillRect(90, 72, 540, 68);
  ctx.strokeStyle = "#0d0d0d";
  ctx.lineWidth = 5;
  ctx.strokeRect(90, 72, 540, 68);

  ctx.fillStyle = "#0d0d0d";
  ctx.font = "900 32px sans-serif";
  ctx.textAlign = "center";
  const bannerTitle =
    mode === "topglobal"
      ? `TOP GLOBAL #${rank} • ${hero.toUpperCase()}`
      : mode === "meme"
        ? "MEME KETAGIHAN STUDIO"
        : "CATATAN TULIS STUDIO";
  ctx.fillText(bannerTitle, 360, 118);

  // Bottom Nameplate
  ctx.fillStyle = "rgba(13, 13, 13, 0.88)";
  ctx.fillRect(90, 710, 540, 150);
  ctx.strokeStyle = "#00e5ff";
  ctx.lineWidth = 4;
  ctx.strokeRect(90, 710, 540, 150);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 40px sans-serif";
  ctx.fillText(name || "Downl-Team", 360, 780);

  ctx.fillStyle = "#00e5ff";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("Generated by Downl-Team • @cahy144hz", 360, 828);

  return await new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

/**
 * 4. Initialize Scraper Hub Controller inside Tools Page
 */
export function initScraperHubController() {
  const catalogList = document.getElementById("scraperCatalogList");
  const searchInput = document.getElementById("scraperSearchInput");
  const catChips = document.querySelectorAll(".scraper-cat-chip");

  // Stalker controls
  const stalkType = document.getElementById("stalkerTypeSelect");
  const stalkIdInput = document.getElementById("stalkerIdInput");
  const stalkZoneInput = document.getElementById("stalkerZoneInput");
  const stalkRunBtn = document.getElementById("stalkerRunBtn");
  const stalkResult = document.getElementById("stalkerResultBox");

  // TempMail controls
  const tempMailCreateBtn = document.getElementById("tempMailCreateBtn");
  const tempMailRefreshBtn = document.getElementById("tempMailRefreshBtn");
  const tempMailAddressEl = document.getElementById("tempMailAddress");
  const tempMailInboxEl = document.getElementById("tempMailInbox");
  let tempMailToken = "";

  // Canvas Studio controls
  const canvasModeSelect = document.getElementById("canvasModeSelect");
  const canvasNameInput = document.getElementById("canvasNameInput");
  const canvasHeroInput = document.getElementById("canvasHeroInput");
  const canvasRankInput = document.getElementById("canvasRankInput");
  const canvasImgInput = document.getElementById("canvasImgInput");
  const canvasRenderBtn = document.getElementById("canvasRenderBtn");
  const canvasSaveBtn = document.getElementById("canvasSaveBtn");
  const canvasPreviewImg = document.getElementById("canvasPreviewImg");
  let latestCanvasBlob = null;

  let allModules = [];
  let activeCategory = "ALL";

  const renderCatalog = () => {
    if (!catalogList) return;
    const q = (searchInput?.value || "").trim().toLowerCase();
    const filtered = allModules.filter((m) => {
      const catOk = activeCategory === "ALL" || m.category === activeCategory;
      const qOk =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.file.toLowerCase().includes(q) ||
        m.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (!filtered.length) {
      catalogList.innerHTML = `<div class="tool-empty-box">Tidak ada modul yang cocok.</div>`;
      return;
    }

    catalogList.innerHTML = filtered
      .map(
        (m) => `
        <div class="scraper-catalog-item">
          <div class="scraper-catalog-meta">
            <span class="scraper-cat-badge">${esc(m.category)}</span>
            <strong>${esc(m.title)}</strong>
            <small>${esc(m.file)} • ${(m.size / 1024).toFixed(1)} KB</small>
            <p>${esc(m.desc)}</p>
          </div>
        </div>`,
      )
      .join("");
  };

  fetch("assets/scrapers-catalog.json")
    .then((r) => r.json())
    .then((data) => {
      if (Array.isArray(data)) {
        allModules = data;
        renderCatalog();
      }
    })
    .catch(() => {});

  searchInput?.addEventListener("input", renderCatalog);
  catChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      catChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeCategory = chip.dataset.cat || "ALL";
      renderCatalog();
    });
  });

  // Stalker
  stalkType?.addEventListener("change", () => {
    if (stalkZoneInput) {
      stalkZoneInput.classList.toggle("hidden", stalkType.value !== "mlbb");
    }
  });

  stalkRunBtn?.addEventListener("click", async () => {
    if (!stalkResult) return;
    triggerHaptic("medium");
    stalkRunBtn.disabled = true;
    stalkResult.classList.remove("hidden");
    stalkResult.innerHTML = `<p>Mengambil data...</p>`;
    try {
      const res = await runLiveStalker(
        stalkType?.value || "mlbb",
        stalkIdInput?.value,
        stalkZoneInput?.value,
      );
      stalkResult.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
          ${res.avatar ? `<img src="${esc(res.avatar)}" style="width:48px;height:48px;border-radius:12px;object-fit:cover;" />` : ""}
          <div>
            <strong>${esc(res.title)}</strong><br/>
            <small>${esc(res.subtitle)}</small>
          </div>
        </div>
        <p style="font-size:0.85rem;margin-bottom:8px;">${esc(res.bio)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${res.stats.map((s) => `<span class="scraper-cat-badge">${esc(s.label)}: ${esc(String(s.value))}</span>`).join("")}
        </div>
      `;
    } catch (err) {
      stalkResult.innerHTML = `<p style="color:#ff3d71;">${esc(err.message)}</p>`;
    } finally {
      stalkRunBtn.disabled = false;
    }
  });

  // TempMail
  tempMailCreateBtn?.addEventListener("click", async () => {
    triggerHaptic("medium");
    tempMailCreateBtn.disabled = true;
    try {
      const acc = await createTempMailAccount();
      tempMailToken = acc.token;
      if (tempMailAddressEl) tempMailAddressEl.textContent = acc.address;
      showToast("Email sementara dibuat!");
    } catch (err) {
      showToast(err.message || "Gagal membuat TempMail");
    } finally {
      tempMailCreateBtn.disabled = false;
    }
  });

  tempMailRefreshBtn?.addEventListener("click", async () => {
    if (!tempMailInboxEl) return;
    triggerHaptic("light");
    try {
      const msgs = await fetchTempMailInbox(tempMailToken);
      if (!msgs.length) {
        tempMailInboxEl.innerHTML = `<small>Kotak masuk masih kosong.</small>`;
        return;
      }
      tempMailInboxEl.innerHTML = msgs
        .map(
          (m) => `
          <div class="scraper-catalog-item">
            <strong>${esc(m.subject || "(Tanpa Subjek)")}</strong>
            <small>Dari: ${esc(m.from?.address || "-")}</small>
            <p>${esc(m.intro || "")}</p>
          </div>`,
        )
        .join("");
    } catch (err) {
      showToast(err.message || "Gagal memuat inbox");
    }
  });

  // Canvas Studio
  canvasRenderBtn?.addEventListener("click", async () => {
    triggerHaptic("medium");
    canvasRenderBtn.disabled = true;
    try {
      latestCanvasBlob = await renderCanvasStudio({
        mode: canvasModeSelect?.value || "topglobal",
        name: canvasNameInput?.value || "cahy144hz",
        hero: canvasHeroInput?.value || "Hayabusa",
        rank: canvasRankInput?.value || "1",
        imageFile: canvasImgInput?.files?.[0] || null,
      });
      if (canvasPreviewImg && latestCanvasBlob) {
        canvasPreviewImg.src = URL.createObjectURL(latestCanvasBlob);
        canvasPreviewImg.classList.remove("hidden");
      }
      canvasSaveBtn?.classList.remove("hidden");
      showToast("Canvas selesai dirender!");
    } catch (err) {
      showToast(err.message || "Gagal render canvas");
    } finally {
      canvasRenderBtn.disabled = false;
    }
  });

  canvasSaveBtn?.addEventListener("click", async () => {
    if (!latestCanvasBlob) return;
    await saveBlobTocahy144hz(
      latestCanvasBlob,
      `donwl_studio_${Date.now()}.png`,
      "Download/Downl-Team",
      { title: "Donwl Studio", type: "Image", tool: "scraper-canvas" },
    );
  });
}
