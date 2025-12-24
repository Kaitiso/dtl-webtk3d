import React, { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthDrawer } from "../context/AuthDrawerContext";
import { supabase } from "../lib/supabase";
import "./auth-drawer.css";

export default function AuthDrawer() {
  const { open, mode, close, switchMode } = useAuthDrawer();
  const navigate = useNavigate();

  // form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPassword2, setNewPassword2] = useState("");

  // helpers
  const [loading, setLoading] = useState(false);
  const [justSignedUp, setJustSignedUp] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  
  // OTP states
  const [showOtpVerification, setShowOtpVerification] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [otpType, setOtpType] = useState<"signup" | "recovery">("signup");

  // Password visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showNewPassword2, setShowNewPassword2] = useState(false);

  if (mode === null) return null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setErr(null);
    setLoading(true);
    setJustSignedUp(false);

    try {
      if (mode === "signin") {
        // ---- SIGN IN: email + password
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        close();
        navigate("/dashboard");
      } else {
        // ---- SIGN UP: email + password với OTP verification
        if (password.length < 6) throw new Error("Password phải từ 6 ký tự.");
        if (password !== password2)
          throw new Error("Password nhập lại không khớp.");

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/dashboard",
          },
        });
        if (error) throw error;

        // Nếu tài khoản đã được confirm trước đó thì có thể Sign In luôn
        if (data?.user?.confirmed_at) {
          alert("Tài khoản đã xác nhận. Bạn có thể Sign In ngay.");
          switchMode("signin");
          return;
        }

        // Hiển thị form OTP verification
        setOtpType("signup");
        setShowOtpVerification(true);
        setJustSignedUp(true);
      }
    } catch (e: any) {
      const msg =
        e?.message ||
        e?.error_description ||
        "Authentication error. Please try again.";
      setErr(msg);
      alert(msg); // thông báo nhỏ, không thay đổi UI
      console.error("[auth error]", e);
    } finally {
      setLoading(false);
    }
  };

  // Forgot password với OTP
  const onForgotPassword = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!email) return alert("Nhập email trước khi khôi phục mật khẩu.");
    
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
      
      // Hiển thị form OTP cho password reset
      setOtpType("recovery");
      setShowOtpVerification(true);
      alert("Đã gửi mã OTP tới email của bạn.");
    } catch (e: any) {
      const msg = e?.message || "Không gửi được mã OTP.";
      setErr(msg);
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const onVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 6) {
      return alert("Vui lòng nhập mã OTP (6-8 số).");
    }

    setLoading(true);
    try {
      if (otpType === "signup") {
        // Verify signup OTP
        const { data, error } = await supabase.auth.verifyOtp({
          email,
          token: otp,
          type: "signup",
        });
        if (error) throw error;

        alert("Xác nhận thành công! Bạn đã đăng ký tài khoản.");
        setShowOtpVerification(false);
        close();
        navigate("/dashboard");
      } else if (otpType === "recovery") {
        // Verify recovery OTP
        const { data, error } = await supabase.auth.verifyOtp({
          email,
          token: otp,
          type: "recovery",
        });
        if (error) throw error;

        // Chuyển sang form đặt mật khẩu mới
        setShowOtpVerification(false);
        setShowPasswordReset(true);
      }
    } catch (e: any) {
      const msg = e?.message || "Mã OTP không đúng hoặc đã hết hạn.";
      setErr(msg);
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  // Reset password với mật khẩu mới
  const onResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      return alert("Mật khẩu mới phải từ 6 ký tự.");
    }
    if (newPassword !== newPassword2) {
      return alert("Mật khẩu nhập lại không khớp.");
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;

      alert("Đặt lại mật khẩu thành công!");
      setShowPasswordReset(false);
      switchMode("signin");
      // Reset form
      setNewPassword("");
      setNewPassword2("");
      setOtp("");
    } catch (e: any) {
      const msg = e?.message || "Không thể đặt lại mật khẩu.";
      setErr(msg);
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const onResendOtp = async () => {
    setLoading(true);
    try {
      if (otpType === "signup") {
        const { error } = await supabase.auth.resend({
          type: "signup",
          email,
        });
        if (error) throw error;
        alert("Đã gửi lại mã OTP xác nhận đăng ký.");
      } else if (otpType === "recovery") {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
        alert("Đã gửi lại mã OTP khôi phục mật khẩu.");
      }
    } catch (e: any) {
      const msg = e?.message || "Không thể gửi lại mã OTP.";
      setErr(msg);
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  // Resend confirmation email (sau khi signup)
  async function resendConfirm() {
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email });
      if (error) throw error;
      alert("Đã gửi lại email xác nhận.");
    } catch (e: any) {
      const msg = e?.message || "Không gửi lại được email xác nhận.";
      setErr(msg);
      alert(msg);
    }
  }

  // OAuth
  const signInWithGoogle = async () => {
    setErr(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/dashboard" },
    });
    if (error) {
      const msg = error.message;
      setErr(msg);
      alert(msg);
      console.error("[google oauth error]", error);
    }
  };

  const signInWithGithub = async () => {
    setErr(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: window.location.origin + "/my-dashboard" },
    });
    if (error) {
      const msg = error.message;
      setErr(msg);
      alert(msg);
      console.error("[github oauth error]", error);
    }
  };

  return (
    <>
      {/* overlay */}
      <div
        aria-hidden
        className={`auth-overlay ${open ? "show" : ""}`}
        onClick={close}
      />

      {/* panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={mode === "signin" ? "Sign in" : "Sign up"}
        className={`auth-panel ${open ? "open" : ""}`}
      >
        <button className="close-btn" onClick={close} aria-label="Close">
          ✕
        </button>

        <h2 className="panel-title">DTL</h2>

        {/* OTP Verification Form */}
        {showOtpVerification && (
          <form className="form" onSubmit={onVerifyOtp}>
            <h3 style={{ color: "#95ed1b", marginBottom: "16px" }}>
              {otpType === "signup" ? "Xác nhận đăng ký" : "Xác nhận khôi phục mật khẩu"}
            </h3>
            
            <p className="muted" style={{ marginBottom: "16px" }}>
              Chúng tôi đã gửi mã OTP tới email: <strong>{email}</strong>
            </p>

            <label htmlFor="otp">Mã OTP</label>
            <input
              id="otp"
              type="text"
              placeholder="Nhập mã OTP (6-8 số)"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 8))}
              maxLength={8}
              required
              disabled={loading}
              style={{ textAlign: "center", fontSize: "18px", letterSpacing: "2px" }}
            />

            <button className="cta" type="submit" disabled={loading || otp.length < 6}>
              {loading ? "Đang xác nhận..." : "Xác nhận OTP"}
            </button>

            <p className="muted">
              Không nhận được mã?{" "}
              <button
                type="button"
                className="link"
                onClick={onResendOtp}
                disabled={loading}
              >
                Gửi lại OTP
              </button>
            </p>

            <p className="muted">
              <button
                type="button"
                className="link"
                onClick={() => {
                  setShowOtpVerification(false);
                  setOtp("");
                }}
                disabled={loading}
              >
                ← Quay lại
              </button>
            </p>
          </form>
        )}

        {/* Password Reset Form */}
        {showPasswordReset && (
          <form className="form" onSubmit={onResetPassword}>
            <h3 style={{ color: "#95ed1b", marginBottom: "16px" }}>
              Đặt mật khẩu mới
            </h3>

            <label htmlFor="new-password">Mật khẩu mới</label>
            <div style={{ position: "relative", width: "100%" }}>
              <input
                id="new-password"
                type={showNewPassword ? "text" : "password"}
                placeholder="Nhập mật khẩu mới"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                disabled={loading}
                style={{ 
                  paddingRight: "50px", 
                  width: "100%",
                  minWidth: "320px"
                }}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                disabled={loading}
                style={{
                  position: "absolute",
                  right: "15px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "0",
                  width: "20px",
                  height: "20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <img 
                  src="/eye.png" 
                  alt="toggle password visibility"
                  style={{
                    width: "18px",
                    height: "18px",
                    opacity: showNewPassword ? 0.8 : 0.5,
                    filter: showNewPassword ? "none" : "grayscale(100%)"
                  }}
                  onError={(e) => {
                    // Fallback nếu không có eye.png
                    e.currentTarget.style.display = "none";
                    e.currentTarget.parentElement!.innerHTML = showNewPassword ? "🙈" : "👁️";
                  }}
                />
              </button>
            </div>

            <label htmlFor="new-password2">Xác nhận mật khẩu mới</label>
            <div style={{ position: "relative", width: "100%" }}>
              <input
                id="new-password2"
                type={showNewPassword2 ? "text" : "password"}
                placeholder="Nhập lại mật khẩu mới"
                value={newPassword2}
                onChange={(e) => setNewPassword2(e.target.value)}
                required
                disabled={loading}
                style={{ 
                  paddingRight: "50px", 
                  width: "100%",
                  minWidth: "320px"
                }}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword2(!showNewPassword2)}
                disabled={loading}
                style={{
                  position: "absolute",
                  right: "15px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "0",
                  width: "20px",
                  height: "20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <img 
                  src="/eye.png" 
                  alt="toggle password visibility"
                  style={{
                    width: "18px",
                    height: "18px",
                    opacity: showNewPassword2 ? 0.8 : 0.5,
                    filter: showNewPassword2 ? "none" : "grayscale(100%)"
                  }}
                  onError={(e) => {
                    // Fallback nếu không có eye.png
                    e.currentTarget.style.display = "none";
                    e.currentTarget.parentElement!.innerHTML = showNewPassword2 ? "🙈" : "👁️";
                  }}
                />
              </button>
            </div>

            <button className="cta" type="submit" disabled={loading}>
              {loading ? "Đang cập nhật..." : "Đặt mật khẩu mới"}
            </button>
          </form>
        )}

        {/* Main Auth Form */}
        {!showOtpVerification && !showPasswordReset && (
          <form className="form" onSubmit={onSubmit}>
          {mode === "signup" ? (
            <>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />

              {/* 2 ô password với nút con mắt */}
              <label htmlFor="su-pass">Password</label>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  id="su-pass"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  style={{ 
                    paddingRight: "50px", 
                    width: "100%",
                    minWidth: "320px"
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  style={{
                    position: "absolute",
                    right: "15px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "0",
                    width: "20px",
                    height: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <img 
                    src="/eye.png" 
                    alt="toggle password visibility"
                    style={{
                      width: "18px",
                      height: "18px",
                      opacity: showPassword ? 0.8 : 0.5,
                      filter: showPassword ? "none" : "grayscale(100%)"
                    }}
                    onError={(e) => {
                      // Fallback nếu không có eye.png
                      e.currentTarget.style.display = "none";
                      e.currentTarget.parentElement!.innerHTML = showPassword ? "🙈" : "👁️";
                    }}
                  />
                </button>
              </div>

              <label htmlFor="su-pass2">Confirm Password</label>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  id="su-pass2"
                  type={showPassword2 ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={password2}
                  onChange={(e) => setPassword2(e.target.value)}
                  required
                  disabled={loading}
                  style={{ 
                    paddingRight: "50px", 
                    width: "100%",
                    minWidth: "320px"
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword2(!showPassword2)}
                  disabled={loading}
                  style={{
                    position: "absolute",
                    right: "15px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "0",
                    width: "20px",
                    height: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <img 
                    src="/eye.png" 
                    alt="toggle password visibility"
                    style={{
                      width: "18px",
                      height: "18px",
                      opacity: showPassword2 ? 0.8 : 0.5,
                      filter: showPassword2 ? "none" : "grayscale(100%)"
                    }}
                    onError={(e) => {
                      // Fallback nếu không có eye.png
                      e.currentTarget.style.display = "none";
                      e.currentTarget.parentElement!.innerHTML = showPassword2 ? "🙈" : "👁️";
                    }}
                  />
                </button>
              </div>

              <button className="cta" type="submit" disabled={loading}>
                {loading ? "Processing..." : "Create Account"}
              </button>

              {/* Gợi ý + Resend confirmation sau khi signup */}
              <p className="muted">
                Already have an account?{" "}
                <button
                  type="button"
                  className="link"
                  onClick={() => switchMode("signin")}
                  disabled={loading}
                >
                  Sign In
                </button>
              </p>
              {justSignedUp && (
                <p className="muted">
                  Không nhận được email?{" "}
                  <button
                    type="button"
                    className="link"
                    onClick={resendConfirm}
                    disabled={loading}
                  >
                    Gửi lại email xác nhận
                  </button>
                </p>
              )}
            </>
          ) : (
            <>
              <label htmlFor="signin-email">Email Address</label>
              <input
                id="signin-email"
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />

              <label htmlFor="password">Password</label>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  style={{ 
                    paddingRight: "50px", 
                    width: "100%",
                    minWidth: "320px"
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  style={{
                    position: "absolute",
                    right: "15px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "0",
                    width: "20px",
                    height: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <img 
                    src="/eye.png" 
                    alt="toggle password visibility"
                    style={{
                      width: "18px",
                      height: "18px",
                      opacity: showPassword ? 0.8 : 0.5,
                      filter: showPassword ? "none" : "grayscale(100%)"
                    }}
                    onError={(e) => {
                      // Fallback nếu không có eye.png
                      e.currentTarget.style.display = "none";
                      e.currentTarget.parentElement!.innerHTML = showPassword ? "🙈" : "👁️";
                    }}
                  />
                </button>
              </div>

              <div className="row-between">
                <a className="link" href="#" onClick={onForgotPassword}>
                  Forgot password?
                </a>
              </div>

              <button className="cta" type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </button>

              <p className="muted">
                <button
                  type="button"
                  className="link"
                  onClick={() => switchMode("signup")}
                  disabled={loading}
                >
                  Sign Up
                </button>{" "}
                to create a new account!
              </p>
            </>
          )}
          </form>
        )}

        <div className="or-sep">
          <span>or</span>
        </div>

        <div className="socials">
          <button
            className="social"
            onClick={signInWithGoogle}
            type="button"
            disabled={loading}
          >
            <img
              alt=""
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              width={18}
              height={18}
            />
            Sign in with Google
          </button>

          <button
            className="social"
            onClick={signInWithGithub}
            type="button"
            disabled={loading}
          >
            <img
              alt=""
              src="https://www.svgrepo.com/svg/512317/github-142"
              width={18}
              height={18}
            />
            Sign in with Github
          </button>
        </div>

        {/* Thông báo ẩn cho screen reader – không thay đổi layout */}
        <p style={{ position: "absolute", left: -9999 }} aria-live="polite">
          {err || ""}
        </p>
      </aside>
    </>
  );
}
