import React, { useEffect, useState } from "react";
import "./home.css";
import { useAuthDrawer } from "../context/AuthDrawerContext";
import { supabase } from "../lib/supabase";

export default function Home() {
  const { openWith } = useAuthDrawer();
  const [typedText, setTypedText] = useState("");
  const fullText = "Nền tảng học CODING & THIẾT KẾ 3D với AI & XR";

  useEffect(() => {
    (async () => {
      try {
        // const t = await ping(); // This line was removed as per the edit hint.
        // console.log("[Neon ping ok]", t);
        supabase.auth.getSession().then(({ data }) => {
          console.log("[supabase] session:", data.session);
        });
      } catch (e) {
        console.error("[Neon ping error]", e);
      }
    })();
  }, []);

  // Typing animation effect
  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setTypedText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 50);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="home-container">
      {/* ===== HERO ===== */}
      <section className="hero">
        <div className="hero__particles">
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
        </div>
        <div className="hero__content">
          <h1 className="hero__title">
            <span className="typing-text">{typedText}</span>
            <span className="cursor">|</span>
          </h1>
          <p className="hero__subtitle">
            WebTK3D giúp bạn và học viên tạo mô hình 3D, game, AR/VR và ứng dụng
            AI ngay trên trình duyệt. Học qua dự án thực tế — vui, dễ hiểu,
            nhiều cảm hứng.
          </p>
          <div className="hero__cta">
            {/* GIỮ NGUYÊN HÀNH VI: mở drawer signup */}
            <button
              className="btn btn--primary btn--glow"
              onClick={() => openWith("signup")}
            >
              <span>🚀</span>
              Bắt đầu học miễn phí
            </button>

            {/* GIỮ NGUYÊN LINK (bạn có thể trỏ đến trang models hiện có) */}
            <a className="btn btn--ghost btn--neon" href="#">
              <span>🎨</span>
              Khám phá 3D Models →
            </a>
          </div>

          <div className="hero__badges">
            <div className="badge">⚡ Tương tác thời gian thực</div>
            <div className="badge">👶 Dành cho mọi lứa tuổi</div>
          </div>
        </div>
        <div className="scroll-indicator" onClick={() => document.querySelector('.intro')?.scrollIntoView({ behavior: 'smooth' })}>
        </div>
      </section>

      {/* ===== INTRO BLURB ===== */}
      <section className="intro">
        <h2 className="section-title">✨ Kiến thức số cho thế hệ sáng tạo</h2>
        <p className="section-subtitle">
          Từ người mới bắt đầu đến đội nhóm chuyên nghiệp — WebTK3D là "xưởng
          sáng tạo" để học lập trình, trí tuệ nhân tạo, thiết kế 3D và XR. Tất
          cả trong một nền tảng, học bằng dự án thật.
        </p>
        <div className="intro__stats">
          <div className="stat-card">
            <h3>10,000+</h3>
            <span>👨‍🎓 Học viên</span>
          </div>
          <div className="stat-card">
            <h3>200+</h3>
            <span>👨‍🏫 Mentor/giảng viên</span>
          </div>
          <div className="stat-card">
            <h3>15+</h3>
            <span>🌍 Quốc gia</span>
          </div>
        </div>
      </section>
    </div>
  );
}