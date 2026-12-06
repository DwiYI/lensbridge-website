/**
 * LensBridge Landing Page Interactivity
 * - Auto-updates Windows download button from hosted downloads/release-info.json
 * - Draggable Before / After illustrative webcam comparison slider
 * - Copy button for optional Wireshark filter inside collapsible details
 */
(function () {
  "use strict";

  // 1. Upgrade Windows download links when release-info.json is published
  const primaryDownloadBtn = document.getElementById("primaryDownloadBtn");
  const primaryDownloadText = document.getElementById("primaryDownloadText");
  const navDownloadBtn = document.getElementById("navDownloadBtn");
  const downloadMeta = document.getElementById("downloadMeta");

  fetch("downloads/release-info.json", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((info) => {
      if (!info || !info.windowsUrl) return;
      if (primaryDownloadBtn) {
        primaryDownloadBtn.setAttribute("href", info.windowsUrl);
        primaryDownloadBtn.setAttribute("download", "");
      }
      if (navDownloadBtn) {
        navDownloadBtn.setAttribute("href", info.windowsUrl);
        navDownloadBtn.setAttribute("download", "");
      }
      document.querySelectorAll(".js-win-download").forEach((el) => {
        el.setAttribute("href", info.windowsUrl);
        el.setAttribute("download", "");
      });

      const artifact = info.installer || info.zip;
      if (primaryDownloadText && artifact && artifact.sizeMb) {
        primaryDownloadText.textContent = `Download for Windows 11 (${artifact.sizeMb} MB)`;
      }
      if (downloadMeta && info.version) {
        const kind = info.installer ? "Simple installer" : "Portable ZIP";
        downloadMeta.textContent = `Windows 11 (64-bit) · v${info.version} · ${kind} · Android 10+ on Google Play`;
      }
    })
    .catch(() => {
      // Static fallback links already point to downloads/LensBridgeStudio-Windows-x64.zip
    });

  // 2. Draggable Before / After Comparison Slider
  const compareStage = document.getElementById("compareStage");
  const beforeClip = document.getElementById("beforeClip");
  const compareDivider = document.getElementById("compareDivider");
  const beforeCanvas = document.getElementById("beforeCanvas");
  const afterCanvas = document.getElementById("afterCanvas");

  if (compareStage && beforeClip && compareDivider && beforeCanvas && afterCanvas) {
    let splitPct = 50;
    let dragging = false;

    const updateSplit = (pct) => {
      splitPct = Math.max(8, Math.min(92, pct));
      beforeClip.style.clipPath = `inset(0 ${100 - splitPct}% 0 0)`;
      compareDivider.style.left = `${splitPct}%`;
      compareStage.setAttribute("aria-valuenow", String(Math.round(splitPct)));
    };

    const pointerToPct = (clientX) => {
      const rect = compareStage.getBoundingClientRect();
      return ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    };

    compareStage.addEventListener("pointerdown", (e) => {
      dragging = true;
      compareStage.setPointerCapture?.(e.pointerId);
      updateSplit(pointerToPct(e.clientX));
    });

    compareStage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      updateSplit(pointerToPct(e.clientX));
    });

    compareStage.addEventListener("pointerup", () => {
      dragging = false;
    });

    compareStage.addEventListener("pointercancel", () => {
      dragging = false;
    });

    compareStage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        updateSplit(splitPct - 4);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        updateSplit(splitPct + 4);
      }
    });

    const roundRect = (ctx, x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const drawSubject = (ctx, cx, cy, sharp) => {
      // Shoulders / sweater
      const coat = ctx.createLinearGradient(cx - 150, cy + 50, cx + 150, cy + 240);
      if (sharp) {
        coat.addColorStop(0, "#24344d");
        coat.addColorStop(0.65, "#172236");
        coat.addColorStop(1, "#1e3a5f");
      } else {
        coat.addColorStop(0, "#3b413d");
        coat.addColorStop(1, "#2a2e2b");
      }
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(cx - 185, cy + 250);
      ctx.quadraticCurveTo(cx - 156, cy + 82, cx - 50, cy + 62);
      ctx.lineTo(cx + 50, cy + 62);
      ctx.quadraticCurveTo(cx + 156, cy + 82, cx + 185, cy + 250);
      ctx.closePath();
      ctx.fill();

      // Shirt collar
      ctx.fillStyle = sharp ? "#eef2f7" : "#9ba39b";
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy + 64);
      ctx.lineTo(cx + 42, cy + 64);
      ctx.lineTo(cx + 20, cy + 148);
      ctx.lineTo(cx - 20, cy + 148);
      ctx.closePath();
      ctx.fill();

      // Neck
      ctx.fillStyle = sharp ? "#d9a582" : "#959887";
      ctx.fillRect(cx - 22, cy + 14, 44, 58);

      // Head
      const skin = ctx.createRadialGradient(cx - 24, cy - 42, 12, cx, cy - 26, 90);
      if (sharp) {
        skin.addColorStop(0, "#f7ccb0");
        skin.addColorStop(0.62, "#dfa884");
        skin.addColorStop(1, "#b17859");
      } else {
        skin.addColorStop(0, "#adb1a0");
        skin.addColorStop(1, "#727769");
      }
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 34, 62, 78, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = sharp ? "#1b202b" : "#323631";
      ctx.beginPath();
      ctx.ellipse(cx, cy - 82, 66, 44, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - 56, cy - 52, 16, 0, Math.PI * 2);
      ctx.arc(cx + 56, cy - 52, 16, 0, Math.PI * 2);
      ctx.fill();

      // Soft warm/cool rim light
      if (sharp) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy - 34, 62, -0.5, 0.72);
        ctx.stroke();

        ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy - 34, 62, 2.45, 3.55);
        ctx.stroke();
      }

      // Glasses
      ctx.strokeStyle = sharp ? "#0f172a" : "#3f4440";
      ctx.lineWidth = sharp ? 3 : 2.5;
      roundRect(ctx, cx - 44, cy - 52, 34, 22, 6);
      ctx.stroke();
      roundRect(ctx, cx + 10, cy - 52, 34, 22, 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 42);
      ctx.lineTo(cx + 10, cy - 42);
      ctx.stroke();

      // Eyes & catchlights
      ctx.fillStyle = sharp ? "#1e293b" : "#444944";
      ctx.beginPath();
      ctx.arc(cx - 27, cy - 41, 4.3, 0, Math.PI * 2);
      ctx.arc(cx + 27, cy - 41, 4.3, 0, Math.PI * 2);
      ctx.fill();
      if (sharp) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx - 28.5, cy - 42.5, 1.5, 0, Math.PI * 2);
        ctx.arc(cx + 25.5, cy - 42.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smile
      ctx.strokeStyle = sharp ? "#8c5239" : "#5a5f54";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy - 12, 20, 0.25, Math.PI - 0.25);
      ctx.stroke();
    };

    const drawScene = (canvas, sharp) => {
      const ctx = canvas.getContext("2d");
      const w = canvas.width;
      const h = canvas.height;

      if (sharp) {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#10192b");
        bg.addColorStop(0.55, "#1a2942");
        bg.addColorStop(1, "#121b2d");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Warm room lamp + soft studio glow
        const lights = [
          { x: 128, y: 128, r: 95, c: "rgba(251, 191, 36, 0.24)" },
          { x: 182, y: 175, r: 44, c: "rgba(245, 158, 11, 0.20)" },
          { x: 642, y: 118, r: 92, c: "rgba(56, 189, 248, 0.24)" },
          { x: 590, y: 205, r: 52, c: "rgba(167, 139, 250, 0.20)" },
        ];
        lights.forEach((l) => {
          const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
          g.addColorStop(0, l.c);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Subtle shelf silhouettes
        ctx.fillStyle = "rgba(11, 14, 20, 0.42)";
        ctx.fillRect(42, 305, 195, 11);
        ctx.fillRect(545, 274, 175, 11);

        drawSubject(ctx, w * 0.5, h * 0.54, true);

        // Clean pill caption
        ctx.fillStyle = "rgba(11, 14, 20, 0.72)";
        roundRect(ctx, w - 188, h - 42, 172, 28, 999);
        ctx.fill();
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(w - 170, h - 28, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f3f6fc";
        ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText("Phone · Sharp & bright", w - 159, h - 24);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#262d28");
        bg.addColorStop(1, "#1b1f1d");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Flat overhead glare
        const glare = ctx.createRadialGradient(w * 0.5, 24, 10, w * 0.5, 24, 270);
        glare.addColorStop(0, "rgba(218, 228, 208, 0.25)");
        glare.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glare;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(140, 152, 140, 0.16)";
        ctx.lineWidth = 2;
        ctx.strokeRect(46, 92, 188, 196);
        ctx.strokeRect(548, 98, 168, 166);

        ctx.save();
        ctx.filter = "blur(2.6px) saturate(0.5) contrast(0.84)";
        drawSubject(ctx, w * 0.5, h * 0.54, false);
        ctx.restore();

        // Low-light webcam grain
        for (let i = 0; i < 1500; i++) {
          const nx = (i * 73) % w;
          const ny = (i * 137 + Math.floor(i / 40) * 19) % h;
          ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.055)" : "rgba(0,0,0,0.075)";
          ctx.fillRect(nx, ny, 3, 3);
        }

        ctx.fillStyle = "rgba(18, 20, 19, 0.72)";
        roundRect(ctx, 16, h - 42, 168, 28, 999);
        ctx.fill();
        ctx.fillStyle = "#cbd5e1";
        ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText("Built-in · Soft & grainy", 30, h - 24);
      }
    };

    drawScene(beforeCanvas, false);
    drawScene(afterCanvas, true);
    updateSplit(50);
  }

  // 3. Copy button for optional power-user Wireshark filter
  const copyFilterBtn = document.getElementById("copyFilterBtn");
  const wiresharkFilter = document.getElementById("wiresharkFilter");
  if (copyFilterBtn && wiresharkFilter) {
    copyFilterBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(wiresharkFilter.textContent.trim());
        copyFilterBtn.textContent = "Copied!";
        setTimeout(() => {
          copyFilterBtn.textContent = "Copy";
        }, 1800);
      } catch {
        copyFilterBtn.textContent = "Copy manually";
      }
    });
  }
})();
