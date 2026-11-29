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
    startISO: "2026-12-06T10:30:00+07:00",
    endISO: "2026-12-06T12:00:00+07:00",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Tr%C6%B0%E1%BB%9Dng+%C4%90%E1%BA%A1i+h%E1%BB%8Dc+Khoa+h%E1%BB%8Dc+T%E1%BB%B1+nhi%C3%AAn+227+Nguy%E1%BB%85n+V%C4%83n+C%E1%BB%AB+Qu%E1%BA%ADn+5&t=&z=16&ie=UTF8&iwloc=&output=embed",
  };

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

  // Nhạc nền nhẹ nhàng bằng Web Audio API (không phụ thuộc file ngoài)
  let audioCtx = null;
  let musicTimer = null;
  let isMusicPlaying = false;

  const CHORDS = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 329.63], // G6
  ];
  const MELODY = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 659.25, 523.25, 493.88,
    440.0, 523.25, 659.25, 523.25,
    587.33, 493.88, 392.0, 493.88,
  ];
  let stepIdx = 0;

  function playTone(freq, duration, volume, type) {
    if (!audioCtx || !isMusicPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function tickMusic() {
    if (!isMusicPlaying) return;
    const bar = Math.floor(stepIdx / 4) % CHORDS.length;
    if (stepIdx % 4 === 0) {
      CHORDS[bar].forEach((f, idx) => {
        setTimeout(() => playTone(f, 2.2, 0.025, "sine"), idx * 70);
      });
    }
    const note = MELODY[stepIdx % MELODY.length];
    playTone(note, 0.9, 0.045, "triangle");
    stepIdx++;
  }

  function updateMusicUI() {
    musicBtn.classList.toggle("is-muted", !isMusicPlaying);
    musicIco.setAttribute("href", isMusicPlaying ? "#i-music" : "#i-music-off");
    musicLabel.textContent = isMusicPlaying ? "Nhạc: Bật" : "Nhạc: Tắt";
  }

  function startMusic() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    if (isMusicPlaying) return;

    isMusicPlaying = true;
    musicBtn.hidden = false;
    updateMusicUI();
    tickMusic();
    musicTimer = setInterval(tickMusic, 650);
  }

  function stopMusic() {
    isMusicPlaying = false;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    updateMusicUI();
  }

  musicBtn.addEventListener("click", () => {
    if (isMusicPlaying) stopMusic();
    else startMusic();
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
    dates: "20261206T033000Z/20261206T050000Z", // 10:30 - 12:00 GMT+7
    location: `${EVENT.venue}, ${EVENT.address}`,
    details: `${EVENT.degree} · Liên hệ Thành: ${EVENT.phoneDisplay}`,
  });
  document.getElementById("gcalBtn").href =
    `https://calendar.google.com/calendar/render?${gcalParams.toString()}`;

  document.getElementById("icsBtn").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//NguyenXuanThanh//Graduation//VI",
      "BEGIN:VEVENT",
      "UID:thanh-graduation-20261206@invite",
      "DTSTAMP:20261129T000000Z",
      "DTSTART:20261206T033000Z",
      "DTEND:20261206T050000Z",
      `SUMMARY:Lễ tốt nghiệp của ${EVENT.graduate}`,
      `LOCATION:${EVENT.venue}, ${EVENT.address}`,
      `DESCRIPTION:${EVENT.degree} · Liên hệ: ${EVENT.phoneDisplay}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Le-tot-nghiep-Nguyen-Xuan-Thanh.ics";
    a.click();
    URL.revokeObjectURL(url);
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
      if (e.target === dlg) dlg.close();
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
    const shareData = {
      title: `Thiệp mời lễ tốt nghiệp · ${EVENT.graduate}`,
      text: `Mời ${guestName} đến dự lễ tốt nghiệp của ${EVENT.graduate} lúc 10:30 – 12:00 ngày 06/12/2026!`,
      url: location.href,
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
      await navigator.clipboard.writeText(location.href);
      shareText.textContent = "Đã chép link!";
      setTimeout(() => {
        shareText.textContent = "Chia sẻ thiệp";
      }, 2000);
    } catch {
      // ignore
    }
  });

  // 9. Lưu thiệp thành ảnh PNG (vẽ bằng Canvas)
  document.getElementById("saveCardBtn").addEventListener("click", () => {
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
      ctx.fillText("Chủ Nhật, 06/12/2026 · 10:30 – 12:00", 450, 910);

      ctx.fillStyle = "#5B6573";
      ctx.font = "500 23px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("Trường ĐH Khoa học Tự nhiên, Cơ sở 1", 450, 965);
      ctx.fillText("227 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM", 450, 1002);

      ctx.fillStyle = "#1B365D";
      ctx.font = "600 24px 'Be Vietnam Pro', sans-serif";
      ctx.fillText(`Liên hệ: ${EVENT.phoneDisplay}`, 450, 1085);

      ctx.fillStyle = "#C89B3C";
      ctx.font = "600 22px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("✦  Hẹn gặp bạn tại buổi lễ  ✦", 450, 1175);

      const link = document.createElement("a");
      link.download = `Thiep-tot-nghiep-${EVENT.graduate.replace(/\s+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = "assets/portrait.jpg";
  });
})();
