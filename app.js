(function () {
  "use strict";

  const EVENT = {
    graduate: "Nguyễn Xuân Thành",
    degree: "Cử nhân Kỹ thuật phần mềm",
    school: "Trường ĐH Khoa học Tự nhiên, ĐHQG-HCM",
    venue: "Trường ĐH Khoa học Tự nhiên, ĐHQG-HCM (Cơ sở 1)",
    address: "227 Nguyễn Văn Cừ, Phường 4, Quận 5, TP. Hồ Chí Minh",
    phoneRaw: "0372583282",
    phoneDisplay: "0372 583 282",
    addressShort: "227 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM",
    dateLine: "Chủ Nhật, 06/12/2026",
    timeRange: "10:30 – 12:00",
    startISO: "2026-12-06T10:30:00+07:00",
    endISO: "2026-12-06T12:00:00+07:00",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Tr%C6%B0%E1%BB%9Dng+%C4%90%E1%BA%A1i+h%E1%BB%8Dc+Khoa+h%E1%BB%8Dc+T%E1%BB%B1+nhi%C3%AAn+227+Nguy%E1%BB%85n+V%C4%83n+C%E1%BB%AB+Qu%E1%BA%ADn+5&t=&z=16&ie=UTF8&iwloc=&output=embed",
  };

  // 0. Nguồn dữ liệu duy nhất: điền các phần tử có data-ev từ EVENT
  document.querySelectorAll("[data-ev]").forEach((el) => {
    const v = EVENT[el.dataset.ev];
    if (v) el.textContent = v;
  });
  const phoneLink = document.getElementById("phoneLink");
  if (phoneLink) phoneLink.href = `tel:${EVENT.phoneRaw}`;

  // Định dạng thời gian cho Google Calendar / ICS (UTC, dạng YYYYMMDDTHHMMSSZ)
  const toCalDate = (iso) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");

  // 1. Cá nhân hóa tên khách mời qua ?to=... hoặc #to=...
  function getParam(key) {
    try {
      const hashParams = new URLSearchParams(location.hash.replace(/^#/, ""));
      const fromHash = hashParams.get(key);
      if (fromHash && fromHash.trim()) return fromHash;
      return new URLSearchParams(location.search).get(key);
    } catch {
      return null;
    }
  }

  const rawGuest = getParam("to");
  const guestName =
    rawGuest && rawGuest.trim()
      ? rawGuest.trim().replace(/\s+/g, " ").slice(0, 48)
      : "Bạn thân mến";

  document.getElementById("introGuest").textContent = guestName;
  document.getElementById("guestName").textContent = guestName;

  // 2. Mở thiệp + hiệu ứng pháo giấy nhẹ + nhạc nền
  const intro = document.getElementById("intro");
  const page = document.getElementById("page");
  const envelopeBtn = document.getElementById("envelopeBtn");
  const replayBtn = document.getElementById("replayBtn");
  const musicBtn = document.getElementById("musicBtn");
  const musicIco = document.getElementById("musicIco").querySelector("use");
  const musicLabel = document.getElementById("musicLabel");
  const bgm = document.getElementById("bgm");
  if (bgm) bgm.volume = 0.45;

  let isMusicPlaying = false;
  let userMuted = false;

  function updateMusicUI() {
    musicBtn.classList.toggle("is-muted", !isMusicPlaying);
    musicIco.setAttribute("href", isMusicPlaying ? "#i-music" : "#i-music-off");
    musicLabel.textContent = isMusicPlaying ? "Nhạc: Bật" : "Bật nhạc";
  }

  function startMusic() {
    if (!bgm || userMuted) return;
    const p = bgm.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        isMusicPlaying = true;
        updateMusicUI();
      }).catch(() => {
        isMusicPlaying = false;
        updateMusicUI();
      });
    } else {
      isMusicPlaying = true;
      updateMusicUI();
    }
  }

  function stopMusic() {
    if (bgm) bgm.pause();
    isMusicPlaying = false;
    updateMusicUI();
  }

  // Thử phát nhạc ngay khi vào trang (nếu trình duyệt chặn autoplay, phát ngay ở lần chạm đầu tiên)
  updateMusicUI();
  startMusic();

  function unlockAudio(e) {
    if (e && e.target && e.target.closest && e.target.closest("#musicBtn")) return;
    if (!isMusicPlaying && !userMuted) startMusic();
  }
  document.addEventListener("pointerdown", unlockAudio, { once: true });
  document.addEventListener("keydown", unlockAudio, { once: true });

  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isMusicPlaying) {
      userMuted = true;
      stopMusic();
    } else {
      userMuted = false;
      startMusic();
    }
  });

  function openInvitation() {
    startMusic();
    intro.classList.add("is-leaving");
    setTimeout(() => {
      intro.hidden = true;
      page.hidden = false;
      window.scrollTo({ top: 0, behavior: "instant" });
      launchConfetti();
    }, 320);
  }

  envelopeBtn.addEventListener("click", openInvitation);
  envelopeBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openInvitation();
    }
  });

  replayBtn.addEventListener("click", () => {
    page.hidden = true;
    intro.hidden = false;
    intro.classList.remove("is-leaving");
    window.scrollTo({ top: 0, behavior: "instant" });
  });

  // 3. Pháo giấy (Confetti)
  function launchConfetti() {
    const canvas = document.getElementById("confetti");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);

    const colors = ["#1B365D", "#C89B3C", "#B83B35", "#E8C97A", "#4A6FA5"];
    const pieces = Array.from({ length: 65 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 140,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 3.2,
      vy: 2.2 + Math.random() * 3.4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = false;
      frame++;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.rot += p.vrot;
        if (frame > 95) p.alpha = Math.max(0, p.alpha - 0.02);
        if (p.alpha > 0 && p.y < window.innerHeight + 30) alive = true;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    requestAnimationFrame(tick);
  }

  // 4. Đếm ngược
  const targetTime = new Date(EVENT.startISO).getTime();
  const endTime = new Date(EVENT.endISO).getTime();
  const cdWrap = document.getElementById("countdown");
  const cdStatus = document.getElementById("cdStatus");
  const elD = document.getElementById("cdDays");
  const elH = document.getElementById("cdHours");
  const elM = document.getElementById("cdMins");
  const elS = document.getElementById("cdSecs");

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    if (now >= endTime) {
      cdWrap.hidden = true;
      cdStatus.hidden = false;
      cdStatus.textContent = "Buổi lễ tốt nghiệp đã khép lại. Cảm ơn bạn thật nhiều!";
      return;
    }
    if (now >= targetTime) {
      cdWrap.hidden = true;
      cdStatus.hidden = false;
      cdStatus.textContent = "Lễ tốt nghiệp đang diễn ra ngay lúc này!";
      return;
    }
    const diff = Math.floor((targetTime - now) / 1000);
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    elD.textContent = pad(days);
    elH.textContent = pad(hours);
    elM.textContent = pad(mins);
    elS.textContent = pad(secs);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 5. Thêm vào lịch (Google Calendar + ICS)
  const gcalParams = new URLSearchParams({
    action: "TEMPLATE",
    text: `Lễ tốt nghiệp của ${EVENT.graduate}`,
    dates: `${toCalDate(EVENT.startISO)}/${toCalDate(EVENT.endISO)}`,
    location: `${EVENT.venue}, ${EVENT.address}`,
    details: `${EVENT.degree} · Liên hệ Thành: ${EVENT.phoneDisplay}`,
  });
  document.getElementById("gcalBtn").href =
    `https://calendar.google.com/calendar/render?${gcalParams.toString()}`;

  const icsEsc = (t) => String(t).replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
  const icsStamp = () => toCalDate(new Date().toISOString());

  document.getElementById("icsBtn").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//NguyenXuanThanh//Graduation//VI",
      "BEGIN:VEVENT",
      "UID:thanh-graduation-20261206@invite",
      `DTSTAMP:${icsStamp()}`,
      `DTSTART:${toCalDate(EVENT.startISO)}`,
      `DTEND:${toCalDate(EVENT.endISO)}`,
      `SUMMARY:${icsEsc(`Lễ tốt nghiệp của ${EVENT.graduate}`)}`,
      `LOCATION:${icsEsc(`${EVENT.venue}, ${EVENT.address}`)}`,
      `DESCRIPTION:${icsEsc(`${EVENT.degree} · Liên hệ: ${EVENT.phoneDisplay}`)}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT2H",
      "ACTION:DISPLAY",
      "DESCRIPTION:Sắp đến giờ lễ tốt nghiệp",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Le-tot-nghiep-Nguyen-Xuan-Thanh.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // 6. Modal Bản đồ & Gửi xe
  const mapModal = document.getElementById("mapModal");
  const mapFrame = document.getElementById("mapFrame");
  const parkingModal = document.getElementById("parkingModal");

  document.getElementById("openMapBtn").addEventListener("click", () => {
    if (!mapFrame.src) mapFrame.src = EVENT.mapEmbedUrl;
    mapModal.showModal();
  });

  document.getElementById("openParkingBtn").addEventListener("click", () => {
    parkingModal.showModal();
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => btn.closest("dialog").close());
  });

  [mapModal, parkingModal].forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      const inside =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dlg.close();
    });
  });

  // 7. Sao chép SĐT
  const copyPhoneBtn = document.getElementById("copyPhoneBtn");
  const copyPhoneText = document.getElementById("copyPhoneText");
  copyPhoneBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(EVENT.phoneRaw);
      copyPhoneText.textContent = "Đã sao chép!";
      setTimeout(() => {
        copyPhoneText.textContent = "Sao chép SĐT";
      }, 2000);
    } catch {
      copyPhoneText.textContent = EVENT.phoneDisplay;
    }
  });

  // 8. Chia sẻ link
  const shareBtn = document.getElementById("shareBtn");
  const shareText = document.getElementById("shareText");
  shareBtn.addEventListener("click", async () => {
    const cleanUrl = location.origin + location.pathname;
    const shareData = {
      title: `Thiệp mời lễ tốt nghiệp · ${EVENT.graduate}`,
      text: `Mời bạn đến dự lễ tốt nghiệp của ${EVENT.graduate} — ${EVENT.timeRange}, ${EVENT.dateLine}!`,
      url: cleanUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(cleanUrl);
      shareText.textContent = "Đã chép link!";
      setTimeout(() => {
        shareText.textContent = "Chia sẻ thiệp";
      }, 2000);
    } catch {
      // ignore
    }
  });

  // 9. Lưu thiệp thành ảnh PNG (vẽ bằng Canvas)
  document.getElementById("saveCardBtn").addEventListener("click", async () => {
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    } catch {
      // ignore
    }
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1280;
    const ctx = canvas.getContext("2d");

    // Nền kem sáng
    ctx.fillStyle = "#FAF7F2";
    ctx.fillRect(0, 0, 900, 1280);

    // Viền trang trí
    ctx.strokeStyle = "#C89B3C";
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, 836, 1216);

    ctx.fillStyle = "#1B365D";
    ctx.fillRect(32, 32, 836, 14);

    // Header trường
    ctx.fillStyle = "#1B365D";
    ctx.font = "600 22px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TRƯỜNG ĐH KHOA HỌC TỰ NHIÊN, ĐHQG-HCM", 450, 110);

    // Tiêu đề
    ctx.fillStyle = "#B83B35";
    ctx.font = "700 44px 'Dancing Script', cursive";
    ctx.fillText("Thiệp mời lễ tốt nghiệp", 450, 185);

    ctx.fillStyle = "#1B365D";
    ctx.font = "700 46px 'Playfair Display', Georgia, serif";
    ctx.fillText(EVENT.graduate, 450, 255);

    ctx.fillStyle = "#5B6573";
    ctx.font = "500 24px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(EVENT.degree, 450, 300);

    // Ảnh chân dung tròn/arch
    const img = new Image();
    img.onload = () => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(450, 520, 165, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const scale = Math.max(330 / img.width, 330 / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, 450 - dw / 2, 355, dw, dh);
      ctx.restore();

      ctx.strokeStyle = "#C89B3C";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(450, 520, 165, 0, Math.PI * 2);
      ctx.stroke();

      // Khách mời
      ctx.fillStyle = "#5B6573";
      ctx.font = "400 22px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("Trân trọng kính mời", 450, 755);

      ctx.fillStyle = "#1B365D";
      ctx.font = "700 42px 'Playfair Display', Georgia, serif";
      ctx.fillText(guestName, 450, 815);

      // Thời gian & Địa điểm
      ctx.fillStyle = "#1F2937";
      ctx.font = "700 30px 'Be Vietnam Pro', sans-serif";
      ctx.fillText(`${EVENT.dateLine} · ${EVENT.timeRange}`, 450, 910);

      ctx.fillStyle = "#5B6573";
      ctx.font = "500 23px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("Trường ĐH Khoa học Tự nhiên, Cơ sở 1", 450, 965);
      ctx.fillText(EVENT.addressShort, 450, 1002);

      ctx.fillStyle = "#1B365D";
      ctx.font = "600 24px 'Be Vietnam Pro', sans-serif";
      ctx.fillText(`Liên hệ: ${EVENT.phoneDisplay}`, 450, 1085);

      ctx.fillStyle = "#C89B3C";
      ctx.font = "600 22px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("✦  Hẹn gặp bạn tại buổi lễ  ✦", 450, 1175);

      const fileName = `Thiep-tot-nghiep-${EVENT.graduate.replace(/\s+/g, "-")}.png`;
      const download = () => {
        const link = document.createElement("a");
        link.download = fileName;
        link.href = canvas.toDataURL("image/png");
        document.body.appendChild(link);
        link.click();
        link.remove();
      };
      canvas.toBlob(async (blob) => {
        if (!blob) return download();
        const file = new File([blob], fileName, { type: "image/png" });
        const isTouch = window.matchMedia("(pointer: coarse)").matches;
        if (isTouch && navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: "Thiệp mời lễ tốt nghiệp" });
            return;
          } catch (err) {
            if (err && err.name === "AbortError") return;
          }
        }
        download();
      }, "image/png");
    };
    img.onerror = () => alert("Không thể tạo ảnh thiệp lúc này, bạn thử lại sau nhé!");
    img.src = "assets/portrait.jpg";
  });

  // 10. Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("is-visible"));
  }
})();
