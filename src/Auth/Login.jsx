import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import { Eye, EyeOff } from "lucide-react";
import AuthShell from "./AuthShell";

/* Student Log in — in the shared AuthShell frame (red brand panel + form side). */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errEmail, setErrEmail] = useState("");
  const [errPassword, setErrPassword] = useState("");

  // If an admin opened this page with ?token=... (impersonation), pick it
  // up here, store it, and skip straight to the dashboard instead of
  // showing the login form.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const impersonationToken = params.get("token");
    const isImpersonated = params.get("isImpersonated") === "true";

    if (impersonationToken) {
      localStorage.setItem("token", impersonationToken);
      localStorage.setItem("isImpersonated", isImpersonated ? "true" : "false");

      // Clean the token out of the URL bar so it isn't left visible/bookmarkable.
      window.history.replaceState({}, "", window.location.pathname);

      toast.success("Logged in successfully 🎉");
      navigate("/user/home", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    // the email exactly as admin gave it, without spaces copied around it
    const cleanEmail = email.trim().toLowerCase();
    const eErr = !cleanEmail ? "Email is required." : EMAIL_RE.test(cleanEmail) ? "" : "Enter a valid email address.";
    const pErr = !password ? "Password is required." : "";
    setErrEmail(eErr);
    setErrPassword(pErr);
    if (eErr || pErr) return;

    setLoading(true);
    try {
      const response = await api.post("/api/user/auth/login", {
        email: cleanEmail,
        password,
      });

      const token = response.data.data.token;
      localStorage.setItem("token", token);
      localStorage.setItem("isImpersonated", "false");

      toast.success("Logged in successfully 🎉");

      navigate("/user/home");
    } catch (error) {
      console.error("Login error:", error);
      setLoading(false);

      const message = error.response?.data?.error?.message || error.response?.data?.message;
      if (message === "Invalid Credentials") {
        toast.error("Wrong email or password");
      } else if (/verify your email/i.test(message || "")) {
        // only an unverified account goes to "resend the verification email"
        toast.error(message);
        setTimeout(() => {
          navigate("/resendverificationemail", { state: { email: cleanEmail } });
        }, 2000);
      } else {
        toast.error(message || (error.response ? "Something went wrong — try again" : "Can't reach the server — check your connection and try again"));
      }
    }
  };

  return (
    <AuthShell active="login">
      <form onSubmit={handleLogin} noValidate>
        <h2 className="lp-h2">Welcome back</h2>
        <p className="lp-sub">Log in to join your classes and continue your homework.</p>

        <label htmlFor="s-email" className="lp-label">Email address<span className="lp-req" aria-hidden="true">*</span></label>
        <input
          id="s-email"
          type="email"
          required
          aria-required="true"
          aria-invalid={!!errEmail}
          autoComplete="email"
          className={`lp-field${errEmail ? " bad" : ""}`}
          value={email}
          onChange={(e) => { setEmail(e.target.value); setErrEmail(""); }}
          placeholder="you@example.com"
          disabled={loading}
        />
        <p className="lp-err" role="alert">{errEmail}</p>

        <div className="lp-row" style={{ marginTop: 8 }}>
          <label htmlFor="s-pass" className="lp-label" style={{ margin: 0 }}>Password<span className="lp-req" aria-hidden="true">*</span></label>
          <Link to="/forgetpassword" className="lp-link">Forgot password?</Link>
        </div>
        <div style={{ position: "relative", marginTop: 6 }}>
          <input
            id="s-pass"
            type={showPassword ? "text" : "password"}
            required
            aria-required="true"
            aria-invalid={!!errPassword}
            autoComplete="current-password"
            className={`lp-field${errPassword ? " bad" : ""}`}
            style={{ paddingRight: 52 }}
            value={password}
            onChange={(e) => { setPassword(e.target.value); setErrPassword(""); }}
            placeholder="Enter your password"
            disabled={loading}
          />
          <button type="button" className="lp-eye" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        <p className="lp-err" role="alert">{errPassword}</p>

        <button type="submit" className="lp-btn" disabled={loading} style={{ marginTop: 10 }}>
          {loading ? <><span className="lp-spin" aria-hidden="true" /> Signing you in…</> : "Log in"}
        </button>
        <p className="lp-foot">
          New to MathsHouse?{" "}
          <button type="button" className="lp-link" onClick={() => navigate("/signup", { state: { fromTab: "login" } })}>Create an account</button>
        </p>
      </form>

      <p className="lp-note"><span className="lp-req" aria-hidden="true">*</span> Required · Teacher or admin? Use your own portal's sign-in page.</p>
    </AuthShell>
  );
};

export default Login;
