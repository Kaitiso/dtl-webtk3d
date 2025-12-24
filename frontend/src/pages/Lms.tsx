// src/pages/Lms.tsx
import React, { useMemo, useState } from "react";
import { Outlet, NavLink, Link, useParams } from "react-router-dom";

/* Swiper cho Banner */
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

/* 👉 chỉ áp dụng style trong LMS (file CSS đã prefix .lms) */
import "./lms.css";

/* ================== DATA ================== */
type Course = {
  id: number | string;
  title: string;
  description: string;
  type: "pro" | "free";
  tag?: string;
  level?: string;
  duration?: string;
  badge?: string;
  learners?: number;
  lessons?: number;
  price?: number | null;
  originalPrice?: number | null;
};

const COURSES: Course[] = [
  {
    id: 1,
    title: "Khoá học 1",
    description: "Cho người mới bắt đầu với HTML/CSS và Responsive.",
    type: "pro",
    tag: "Mới",
    level: "Cơ bản",
    duration: "20+ giờ",
    badge: "🧩",
    learners: 12500,
    lessons: 45,
    price: 499000,
    originalPrice: 999000,
  },
  {
    id: 2,
    title: "Khoá học 2",
    description: "Nắm vững JS hiện đại, ES6+, bất đồng bộ, DOM.",
    type: "pro",
    tag: "Hot",
    level: "Trung bình",
    duration: "30+ giờ",
    badge: "⚡",
    learners: 20340,
    lessons: 70,
    price: 799000,
    originalPrice: 1299000,
  },
  {
    id: 3,
    title: "Khoá học 3",
    description: "Tiền xử lý CSS giúp viết style nhanh và dễ bảo trì.",
    type: "pro",
    tag: "Frontend",
    level: "Cơ bản",
    duration: "10+ giờ",
    badge: "🎨",
    learners: 8300,
    lessons: 28,
    price: 399000,
    originalPrice: 699000,
  },
  {
    id: 4,
    title: "Khoá học 4",
    description: "Khởi đầu với component, hook, router.",
    type: "free",
    tag: "Miễn phí",
    level: "Cơ bản",
    duration: "8+ giờ",
    badge: "⚛️",
    learners: 54000,
    lessons: 25,
    price: 0,
  },
  {
    id: 5,
    title: "Khoá học 5",
    description: "Xây dựng REST API, JWT, MVC.",
    type: "free",
    tag: "Miễn phí",
    level: "Trung bình",
    duration: "12+ giờ",
    badge: "🧪",
    learners: 27100,
    lessons: 30,
    price: 0,
  },
  {
    id: 6,
    title: "Khoá học 6",
    description: "Quản lý mã nguồn, workflow, pull request.",
    type: "free",
    tag: "Miễn phí",
    level: "Cơ bản",
    duration: "5+ giờ",
    badge: "🌿",
    learners: 9900,
    lessons: 14,
    price: 0,
  },
  {
    id: 7,
    title: "Khoá học 7",
    description: "Quản lý mã nguồn, workflow, pull request.",
    type: "free",
    tag: "Miễn phí",
    level: "Cơ bản",
    duration: "5+ giờ",
    badge: "🌿",
    learners: 12100,
    lessons: 14,
    price: 0,
  },
  {
    id: 8,
    title: "Khoá học 8",
    description: "Quản lý mã nguồn, workflow, pull request.",
    type: "free",
    tag: "Miễn phí",
    level: "Cơ bản",
    duration: "5+ giờ",
    badge: "🌿",
    learners: 7800,
    lessons: 14,
    price: 0,
  },
  {
    id: 9,
    title: "Khoá học 9",
    description: "Ôn tập dự án thực tế, best practices.",
    type: "free",
    tag: "Miễn phí",
    level: "Cơ bản",
    duration: "5+ giờ",
    badge: "🌿",
    learners: 6200,
    lessons: 10,
    price: 0,
  },
  {
    id: 10,
    title: "Khoá học 10",
    description: "Quản lý mã nguồn, workflow, pull request.",
    type: "free",
    tag: "Miễn phí",
    level: "Cơ bản",
    duration: "5+ giờ",
    badge: "🌿",
    learners: 6100,
    lessons: 12,
    price: 0,
  },
];

const BLOG_POSTS = [
  {
    id: 1,
    href: "#",
    title:
      "Trải nghiệm học thử React Native, DevOps, C++ vô cùng chất lượng cùng F8",
    excerpt:
      "Để giúp học viên mới cảm nhận rõ ràng chất lượng giảng dạy, F8 đã xây dựng 3 lớp học thử: C++, React Native và DevOps với lộ trình rõ ràng.",
    tag: "React Native",
    timeAgo: "11 ngày trước",
    readTime: "2 phút đọc",
    author: {
      name: "Huyền Lê Ngọc",
      avatar: "https://i.pravatar.cc/120?img=64",
    },
    thumbnail:
      "https://files.fullstack.edu.vn/f8-prod/blog_posts/65/61dfb2160ef71.png",
  },
  {
    id: 2,
    href: "#",
    title: "Giới thiệu về ngành CNTT và Những Kiến Thức Cơ Bản Bắt Buộc",
    excerpt:
      "Ngành CNTT phát triển mạnh, ảnh hưởng lớn tới mọi mặt đời sống. Đây là các kiến thức nền tảng bạn cần nắm vững để bắt đầu.",
    tag: "học-lập-trình",
    timeAgo: "2 tháng trước",
    readTime: "3 phút đọc",
    author: { name: "Hoàng Tuấn", avatar: "https://i.pravatar.cc/120?img=12" },
    thumbnail:
      "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1280&auto=format&fit=crop",
  },
] as const;

/* ================== LAYOUT ================== */
function Topbar(): JSX.Element {
  return (
    <header className="topbar">
      <div className="topbar-inner" />
    </header>
  );
}

function Sidebar(): JSX.Element {
  const Item = ({
    to,
    label,
    icon,
    end = false,
  }: {
    to: string;
    label: string;
    icon: React.ReactNode;
    end?: boolean;
  }) => (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => "sb-item" + (isActive ? " sb-active" : "")}
    >
      <span className="sb-icon">{icon}</span>
      <span className="sb-text">{label}</span>
    </NavLink>
  );

  return (
    <aside className="sidebar">
      <nav className="sb-nav">
        {/* Dùng ABSOLUTE path để không cộng dồn */}
        <Item to="/lms" end label="Trang chủ" icon={"🏠"} />
        <Item to="/lms/roadmap" label="Lộ trình" icon={"🧭"} />
        <Item to="/lms/blog" label="Bài viết" icon={"📝"} />
      </nav>
    </aside>
  );
}

function Layout(): JSX.Element {
  return (
    <div className="lms">
      <Topbar />
      <Sidebar />
      <main className="with-sidebar" style={{ paddingTop: "56px" }}>
        <Outlet />
      </main>
    </div>
  );
}

/* ================== REUSABLE ================== */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xl md:text-2xl font-extrabold mb-4">{children}</h2>
  );
}
function fmtVND(n?: number | null): string {
  if (n == null) return "";
  return n.toLocaleString("vi-VN") + "đ";
}
function UsersIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M16 11a4 4 0 1 0-3.999-4A4 4 0 0 0 16 11Zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3Zm8 2c-3.314 0-6 2.015-6 4.5V20h12v-2.5C22 15.015 19.314 13 16 13Zm-8 1c-2.761 0-5 1.79-5 4v2h6v-1.5c0-.902.228-1.746.63-2.5A6.66 6.66 0 0 0 8 14Z" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 1a11 11 0 1 0 11 11A11 11 0 0 0 12 1Zm1 11.27 3.47 2.08-.76 1.23L11 13V6h2Z" />
    </svg>
  );
}

/* Card khoá học */
function CourseCard({
  course,
  index = 0,
  to,
}: {
  course: Course;
  index?: number;
  to?: string;
}) {
  const gradients = [
    "linear-gradient(135deg,#f97316,#f43f5e)",
    "linear-gradient(135deg,#3b82f6,#06b6d4)",
    "linear-gradient(135deg,#ec4899,#8b5cf6)",
    "linear-gradient(135deg,#10b981,#3b82f6)",
    "linear-gradient(135deg,#f59e0b,#ef4444)",
    "linear-gradient(135deg,#0ea5e9,#9333ea)",
  ];
  const bg = gradients[index % gradients.length];
  const linkTo: string = to ?? `course/${course.id}`; // 👈 tương đối để ở trong /lms
  const isFree = course.type === "free" || course.price === 0;

  return (
    <article
      className={`course-card clickable ${isFree ? "is-free" : "is-pro"}`}
      role="link"
    >
      <Link to={linkTo} className="stretched-link" />
      <div className="course-cover" style={{ background: bg }}>
        {!isFree && <span className="course-badge">👑</span>}
      </div>
      <div className="course-body">
        <h3 className="course-title">{course.title}</h3>
        <div className="course-price-row">
          {isFree ? (
            <span className="price-free">Miễn phí</span>
          ) : (
            <>
              {course.originalPrice != null && (
                <span className="price-old">
                  {fmtVND(course.originalPrice)}
                </span>
              )}
              {course.price != null && (
                <span className="price-sale">{fmtVND(course.price)}</span>
              )}
            </>
          )}
        </div>
      </div>
      <footer className="course-footer">
        <div className="meta-item">
          <UsersIcon />
          <span>{(course.learners ?? 0).toLocaleString("vi-VN")}</span>
        </div>
        <div className="meta-item">
          <PlayIcon />
          <span>{course.lessons ?? 0}</span>
        </div>
        <div className="meta-item">
          <ClockIcon />
          <span>{course.duration ?? "0h0p"}</span>
        </div>
      </footer>
    </article>
  );
}

/* ----- BlogCard (giữ nguyên bố cục) ----- */
function BlogCard({
  post,
}: {
  post: {
    author: { avatar: string; name: string };
    title: string;
    excerpt: string;
    tag: string;
    timeAgo: string;
    readTime: string;
    thumbnail: string;
  };
}) {
  return (
    <article className="blog-card">
      <div className="blog-pin">
        <button aria-label="Bookmark">🔖</button>
        <button aria-label="More">⋯</button>
      </div>
      <div className="blog-card-grid">
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <img
              src={post.author.avatar}
              alt=""
              style={{
                width: 40,
                height: 40,
                borderRadius: "999px",
                objectFit: "cover",
              }}
            />
            <div style={{ fontWeight: 600 }}>{post.author.name}</div>
          </div>
          <h3 style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>
            {post.title}
          </h3>
          <p style={{ color: "#374151", marginTop: 12 }}>{post.excerpt}</p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              marginTop: 16,
              color: "#6b7280",
              fontSize: 14,
            }}
          >
            <span
              style={{
                background: "#f3f4f6",
                color: "#111827",
                borderRadius: 9999,
                padding: "6px 12px",
                fontWeight: 600,
              }}
            >
              {post.tag}
            </span>
            <span>{post.timeAgo}</span>
            <span>· {post.readTime}</span>
          </div>
        </div>
        <div className="blog-thumb">
          <img
            src={post.thumbnail}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>
    </article>
  );
}

/* ----- Accordion cho CourseDetail ----- */
type Lesson = {
  id?: string | number;
  title: string;
  duration?: string;
  preview?: boolean;
};
type Section = { id: string | number; title: string; lessons?: Lesson[] };

function CourseAccordion({ sections = [] as Section[] }) {
  const [open, setOpen] = useState<Set<string | number>>(new Set());
  const allOpen = sections.length > 0 && open.size === sections.length;

  const toggle = (id: string | number) =>
    setOpen((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const expandAll = () => setOpen(new Set(sections.map((s) => s.id)));
  const collapseAll = () => setOpen(new Set());

  const meta = useMemo(() => {
    const lessons = sections.reduce((a, s) => a + (s.lessons?.length || 0), 0);
    return { chapters: sections.length, lessons };
  }, [sections]);

  return (
    <div>
      <div className="ca-toolbar">
        <div className="meta">
          <b>{meta.chapters}</b> chương • <b>{meta.lessons}</b> bài học
        </div>
        <button
          className="toggle-all"
          onClick={allOpen ? collapseAll : expandAll}
        >
          {allOpen ? "Thu gọn tất cả" : "Mở rộng tất cả"}
        </button>
      </div>

      <div className="acc-list">
        {sections.map((sec, idx) => {
          const isOpen = open.has(sec.id);
          const count = sec.lessons?.length || 0;
          return (
            <div key={sec.id} className="acc-item">
              <button
                type="button"
                className="acc-row"
                aria-expanded={isOpen}
                onClick={() => toggle(sec.id)}
              >
                <div className="acc-left">
                  <span className="acc-plus">+</span>
                  <span className="acc-title">
                    {idx + 1}. {sec.title}
                  </span>
                </div>
                <span className="acc-count">{count} bài học</span>
              </button>

              <div className={`acc-content ${isOpen ? "open" : ""}`}>
                <div className="acc-inner">
                  {count ? (
                    <ul className="acc-ul">
                      {sec.lessons!.map((l, i) => (
                        <li key={l.id ?? i} className="acc-lesson">
                          <button className="acc-lesson-btn">
                            <div className="acc-lesson-title">
                              {i + 1}. {l.title}
                            </div>
                            {l.duration && (
                              <div className="acc-lesson-time">
                                {l.duration}
                              </div>
                            )}
                          </button>
                          {l.preview && <span className="badge">Học thử</span>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="acc-empty">Chương này chưa có bài học.</div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ----- Hero + Banner + Pages ----- */
function Hero() {
  return (
    <section className="bg-gradient-to-r from-sky-500 to-sky-400 text-white">
      <div className="container px-4 py-10 md:py-14">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="hidden md:block">
            <div className="aspect-video rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20" />
          </div>
        </div>
      </div>
    </section>
  );
}
function BannerSlider() {
  const banners = [
    { id: 1, slideClass: "banner-slide--jspro" },
    { id: 2, slideClass: "banner-slide--react" },
    { id: 3, slideClass: "banner-slide--project" },
  ];
  return (
    <div className="container px-4 py-6">
      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        slidesPerView={1}
        loop
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation
        className="rounded-[28px] overflow-hidden shadow-lg banner-swiper"
      >
        {banners.map((b) => (
          <SwiperSlide key={b.id}>
            <div className={`banner-slide ${b.slideClass}`}>
              <div className="banner-slide__inner text-white grid grid-cols-1 md:grid-cols-2 items-center gap-6 p-8 md:p-12">
                <div className="space-y-4">
                  <h2 className="text-3xl md:text-4xl font-bold leading-snug">
                    Học hiệu quả hơn mỗi ngày
                  </h2>
                  <p className="text-base md:text-lg/7 opacity-90">
                    Khoá Pro & Miễn phí, dự án thực tế, mentor hỗ trợ.
                  </p>
                  <button className="btn-outline-pill btn-pill-lg">
                    BẮT ĐẦU HỌC
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M13.172 12l-4.95-4.95 1.414-1.414L16 12l-6.364 6.364-1.414-1.414z" />
                    </svg>
                  </button>
                </div>
                <div className="hidden md:block" />
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

function Home() {
  const pro = COURSES.filter((c) => c.type === "pro");
  const free = COURSES.filter((c) => c.type === "free");
  return (
    <div>
      <Hero />
      <BannerSlider />
      <section className="container px-4 py-8">
        <SectionTitle>Khóa học Pro</SectionTitle>
        <div className="cards-grid">
          {pro.map((c, i) => (
            <CourseCard key={String(c.id)} index={i} course={c} />
          ))}
        </div>
      </section>
      <section className="container px-4 pb-12">
        <SectionTitle>Khóa học miễn phí</SectionTitle>
        <div className="cards-grid">
          {free.map((c, i) => (
            <CourseCard
              key={String(c.id)}
              index={i}
              course={{ ...c, price: 0 }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function Roadmap() {
  return (
    <section className="container px-4 py-12">
      <h2 className="rt-title">Lộ trình học</h2>
      <p className="rt-desc">
        Để bắt đầu một cách thuận lợi, bạn nên tập trung vào một lộ trình học.
        Ví dụ: Front-end hoặc Back-end.
      </p>
      <div className="rt-grid">
        <article className="rt-card">
          <div className="rt-content">
            <h3 className="rt-card-title">Lộ trình học Front-end</h3>
            <p className="rt-card-desc">
              Học HTML/CSS, JavaScript, React và các kỹ năng cần thiết để xây
              dựng giao diện web.
            </p>
            <Link to="?tab=frontend" className="rt-btn">
              XEM CHI TIẾT
            </Link>
          </div>
          <div className="rt-illu">
            <div className="rt-illu-circle">
              <img
                src="https://raw.githubusercontent.com/github/explore/main/topics/react/react.png"
                alt="Front-end"
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            </div>
          </div>
        </article>
        <article className="rt-card">
          <div className="rt-content">
            <h3 className="rt-card-title">Lộ trình học Back-end</h3>
            <p className="rt-card-desc">
              Làm việc với dữ liệu, API, bảo mật, kiến trúc — thiên về tư duy
              logic và hệ thống.
            </p>
            <Link to="?tab=backend" className="rt-btn">
              XEM CHI TIẾT
            </Link>
          </div>
          <div className="rt-illu">
            <div className="rt-illu-circle">
              <img
                src="https://raw.githubusercontent.com/github/explore/main/topics/nodejs/nodejs.png"
                alt="Back-end"
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

function Blog() {
  const TOPICS = [
    "Front-end / Mobile apps",
    "Back-end / Devops",
    "UI / UX / Design",
    "Others",
  ] as const;
  const [activeTopic, setActiveTopic] = useState<string | null>(null);

  return (
    <main className="container mx-auto max-w-6xl px-4 py-8">
      <style>{`
        .topics-wrap { display:flex; flex-wrap:wrap; gap:12px; margin:0; padding:0; list-style:none; }
        .topic-item { list-style:none; }
        .topic-item.full { flex-basis:100%; }
        .topic-chip { display:inline-flex; align-items:center; padding:10px 16px; border-radius:9999px; border:0;
          background:#f1f3f5; color:#1f2937; font-weight:600; font-size:15px; box-shadow:inset 0 0 0 1px rgba(0,0,0,.04);
          cursor:pointer; transition:background .15s ease; }
        .topic-chip:hover { background:#e9ecef; }
        .topic-chip.is-active { background:#111827; color:#fff; }
        .topic-title { font-size:12px; font-weight:600; color:#6b7280; margin:0 0 12px; letter-spacing:.02em; }
      `}</style>

      <header className="mb-6">
        <h1 className="text-[34px] md:text-[40px] font-extrabold">
          Bài viết nổi bật
        </h1>
        <p className="text-gray-600 mt-3">
          Tổng hợp các bài viết chia sẻ về kinh nghiệm tự học lập trình online
          và các kỹ thuật lập trình web.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8">
        <div className="space-y-6">
          {BLOG_POSTS.map((p) => (
            <BlogCard key={p.id} post={p} />
          ))}
        </div>
        <aside className="lg:sticky lg:top-8 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h3 className="topic-title">XEM CÁC BÀI VIẾT THEO CHỦ ĐỀ</h3>
            <ul className="topics-wrap">
              {TOPICS.map((t, i) => {
                const isActive = activeTopic === t;
                return (
                  <li key={t} className={`topic-item ${i < 2 ? "full" : ""}`}>
                    <button
                      type="button"
                      onClick={() => setActiveTopic(t)}
                      className={`topic-chip ${isActive ? "is-active" : ""}`}
                      aria-pressed={isActive}
                    >
                      {t}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}

function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const DURS = ["05:12", "07:45", "08:30", "09:10"];
  const mk = (n: number, p: string) =>
    Array.from({ length: n }, (_, i) => ({
      id: `${p}${i + 1}`,
      title: `Bài ${i + 1}`,
      duration: DURS[i % DURS.length],
    }));

  const course = COURSES.find((c) => String(c.id) === id) ?? {
    id,
    title: "Thiết kế 3d",
    level: "Cơ bản",
    duration: "10 giờ 29 phút",
  };
  const sections = [
    { id: "s1", title: "Giới thiệu", lessons: mk(3, "s1-") },
    { id: "s2", title: "Bài 1", lessons: mk(12, "s2-") },
    { id: "s3", title: "Bài 2", lessons: mk(10, "s3-") },
    { id: "s4", title: "Bài 3", lessons: mk(6, "s4-") },
  ];
  const totalLessons = sections.reduce(
    (s, x) => s + (x.lessons?.length ?? 0),
    0
  );

  return (
    <div className="container course-detail" style={{ padding: "32px 16px" }}>
      <div>
        <h1 className="cd-title">{course.title}</h1>
        <p className="cd-sub">
          Khóa học thiết kế từ cơ bản tới nâng cao dành cho người mới bắt đầu.
          Mục tiêu là nắm được các khái niệm cốt lõi để có nền tảng vững chắc
          trước khi trở thành designer.
        </p>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <h2 style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>
            Nội dung khóa học
          </h2>
        </div>
        <div style={{ color: "#4b5563", marginBottom: 16 }}>
          <b>{sections.length}</b> chương • <b>{totalLessons}</b> bài học • Thời
          lượng <b>{course.duration ?? "—"}</b>
        </div>
        <CourseAccordion sections={sections as any} />
      </div>

      <aside className="right-col">
        <div className="preview-card">
          <div className="preview-media">
            <button className="play-btn" aria-label="Xem giới thiệu khóa học">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          </div>
        </div>
        <p
          style={{
            marginTop: 12,
            textAlign: "center",
            color: "#374151",
            fontWeight: 500,
          }}
        >
          Xem giới thiệu khóa học
        </p>

        <div className="cta-card">
          <div className="cta-title">
            {typeof course === "object" && "type" in course && course.type === "free" || ("price" in course && course.price === 0)
              ? "Miễn phí"
              : ("price" in course && fmtVND(course.price))}
          </div>
          <button className="btn-primary">ĐĂNG KÝ HỌC</button>
          <ul style={{ marginTop: 24, listStyle: "none", padding: 0 }}>
            <li className="feature">
              <IconDot /> <span>Trình độ cơ bản</span>
            </li>
            <li className="feature">
              <IconList />{" "}
              <span>
                Tổng số <b>{totalLessons}</b> bài học
              </span>
            </li>
            <li className="feature">
              <IconClock />{" "}
              <span>
                Thời lượng <b>{course.duration ?? "—"}</b>
              </span>
            </li>
            <li className="feature">
              <IconAnywhere /> <span>Học mọi lúc, mọi nơi</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
function IconDot() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="6" />
    </svg>
  );
}
function IconList() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M4 6h2v2H4V6zm4 0h12v2H8V6zm-4 5h2v2H4v-2zm4 0h12v2H8v-2zm-4 5h2v2H4v-2zm4 0h12v2H8v-2z" />
    </svg>
  );
}
function IconClock() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm1 11.27 3.47 2.08-.76 1.23L11 13V6h2Z" />
    </svg>
  );
}
function IconAnywhere() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5Z" />
    </svg>
  );
}

function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-center p-8">
      <div>
        <div className="text-7xl">🧭</div>
        <h1 className="text-2xl font-extrabold mt-4 mb-2">
          Không tìm thấy trang
        </h1>
        <Link to="." className="text-brand">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}

/* ===== Exports cho nested routing ===== */
export default Layout;
export { Home, Roadmap, Blog, CourseDetail, NotFound };
