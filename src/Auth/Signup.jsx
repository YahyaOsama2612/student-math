import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import usePost from "@/hooks/usePost";
import useGet from "@/hooks/useGet";
import api from "@/api/api";
import AuthShell from "./AuthShell";

/* Student Create account — in the shared AuthShell frame (red brand panel + form side), same look as Log in.
   Every field is required (the server refuses a sign-up without any of them). */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRENGTH_COLORS = ["#e5e7eb", "#dc2626", "#d97706", "#2563eb", "#15803d"];
const STRENGTH_LABELS = ["—", "Weak", "Fair", "Good", "Strong"];

const strengthOf = (pw) => {
  if (!pw) return 0;
  let n = 0;
  if (pw.length >= 8) n++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) n++;
  if (/\d/.test(pw)) n++;
  if (/[^A-Za-z0-9]/.test(pw)) n++;
  return Math.max(1, n);
};

const Req = () => <span className="lp-req" aria-hidden="true">*</span>;

const Signup = () => {
  const navigate = useNavigate();

  const { postData, loading: posting } = usePost();
  const { data: selectData } = useGet("/api/user/auth/select");

  const [grades, setGrades] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    nickname: "",
    email: "",
    password: "",
    phone: "",
    category: "",
    grade: "",
  });

  const set = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleChange = async (e) => {
    const { name, value } = e.target;
    set(name, value);

    // picking a category loads its grades
    if (name === "category") {
      setForm((prev) => ({ ...prev, category: value, grade: "" }));
      setGrades([]);
      if (!value) return;
      setLoadingGrades(true);
      try {
        const res = await api.get(`/api/user/auth/select`, { params: { categoryId: value } });
        setGrades(res.data?.data?.grades || []);
      } catch (err) {
        console.error("Error fetching grades:", err);
      } finally {
        setLoadingGrades(false);
      }
    }
  };

  const validate = () => {
    const e = {};
    if (!form.firstname.trim()) e.firstname = "First name is required.";
    if (!form.lastname.trim()) e.lastname = "Last name is required.";
    if (!form.nickname.trim()) e.nickname = "Nickname is required.";
    if (!form.phone.trim()) e.phone = "Phone is required.";
    else if (!/^\+?[\d\s-]{7,20}$/.test(form.phone.trim())) e.phone = "Enter a valid phone number.";
    if (!form.email.trim()) e.email = "Email is required.";
    else if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email address.";
    if (!form.password) e.password = "Password is required.";
    else if (form.password.length < 6) e.password = "Use at least 6 characters.";
    if (!form.category) e.category = "Choose your category.";
    if (!form.grade) e.grade = "Choose your grade.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      ...form,
      firstname: form.firstname.trim(),
      lastname: form.lastname.trim(),
      nickname: form.nickname.trim(),
      phone: form.phone.trim(),
      email: form.email.trim().toLowerCase(),
    };
    try {
      await postData(payload, "/api/user/auth/signup", "Welcome to MathsHouse! 🎉");
      navigate("/message", { state: { email: payload.email } });
    } catch (err) {
      console.error("Signup error:", err);
    }
  };

  const strength = strengthOf(form.password);
  const field = (name) => `lp-field${errors[name] ? " bad" : ""}`;
  const categories = selectData?.data?.categories || [];

  return (
    <AuthShell active="signup" wide>
      <form onSubmit={handleSignup} noValidate>
        <h2 className="lp-h2">Create your account</h2>
        <p className="lp-sub">It takes a minute. We'll email you a link to verify your address.</p>

        <div className="lp-grid2">
          <div>
            <label htmlFor="su-first" className="lp-label">First name<Req /></label>
            <input id="su-first" name="firstname" required aria-required="true" aria-invalid={!!errors.firstname} autoComplete="given-name"
              className={field("firstname")} value={form.firstname} onChange={handleChange} placeholder="Your first name" disabled={posting} />
            <p className="lp-err-sm" role="alert">{errors.firstname}</p>
          </div>
          <div>
            <label htmlFor="su-last" className="lp-label">Last name<Req /></label>
            <input id="su-last" name="lastname" required aria-required="true" aria-invalid={!!errors.lastname} autoComplete="family-name"
              className={field("lastname")} value={form.lastname} onChange={handleChange} placeholder="Your last name" disabled={posting} />
            <p className="lp-err-sm" role="alert">{errors.lastname}</p>
          </div>
        </div>

        <div className="lp-grid2">
          <div>
            <label htmlFor="su-nick" className="lp-label">Nickname<Req /></label>
            <input id="su-nick" name="nickname" required aria-required="true" aria-invalid={!!errors.nickname} autoComplete="nickname"
              className={field("nickname")} value={form.nickname} onChange={handleChange} placeholder="What should we call you?" disabled={posting} />
            <p className="lp-err-sm" role="alert">{errors.nickname}</p>
          </div>
          <div>
            <label htmlFor="su-phone" className="lp-label">Phone<Req /></label>
            <input id="su-phone" name="phone" type="tel" inputMode="tel" required aria-required="true" aria-invalid={!!errors.phone} autoComplete="tel"
              className={field("phone")} value={form.phone} onChange={handleChange} placeholder="Your phone number" disabled={posting} />
            <p className="lp-err-sm" role="alert">{errors.phone}</p>
          </div>
        </div>

        <div className="lp-grid2 lp-stack-m">
          <div>
            <label htmlFor="su-email" className="lp-label">Email address<Req /></label>
            <input id="su-email" name="email" type="email" required aria-required="true" aria-invalid={!!errors.email} autoComplete="email"
              className={field("email")} value={form.email} onChange={handleChange} placeholder="you@example.com" disabled={posting} />
            <p className="lp-err-sm" role="alert">{errors.email}</p>
          </div>
          <div>
            <label htmlFor="su-pass" className="lp-label">Password<Req /></label>
            <div style={{ position: "relative" }}>
              <input id="su-pass" name="password" type={showPassword ? "text" : "password"} required aria-required="true" aria-invalid={!!errors.password}
                autoComplete="new-password" className={field("password")} style={{ paddingRight: 52 }} value={form.password} onChange={handleChange}
                placeholder="At least 6 characters" disabled={posting} />
              <button type="button" className="lp-eye" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <div className="lp-row" style={{ gap: 8 }}>
              <div className="lp-bars" style={{ flex: 1 }} aria-hidden="true">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} style={n <= strength ? { background: STRENGTH_COLORS[strength] } : undefined} />
                ))}
              </div>
              <p className="lp-strength" aria-live="polite" style={{ marginTop: 6, whiteSpace: "nowrap", fontSize: 11.5 }}>
                <b style={{ color: strength ? STRENGTH_COLORS[strength] : "#6b7280" }}>{STRENGTH_LABELS[strength]}</b>
              </p>
            </div>
            <p className="lp-err-sm" role="alert">{errors.password}</p>
          </div>
        </div>

        <div className="lp-grid2">
          <div>
            <label htmlFor="su-cat" className="lp-label">Category<Req /></label>
            <select id="su-cat" name="category" required aria-required="true" aria-invalid={!!errors.category}
              className={`${field("category")}${form.category ? "" : " empty"}`} value={form.category} onChange={handleChange} disabled={posting}>
              <option value="" disabled>Choose your category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <p className="lp-err-sm" role="alert">{errors.category}</p>
          </div>
          <div>
            <label htmlFor="su-grade" className="lp-label">Grade<Req /></label>
            <select id="su-grade" name="grade" required aria-required="true" aria-invalid={!!errors.grade}
              className={`${field("grade")}${form.grade ? "" : " empty"}`} value={form.grade} onChange={handleChange}
              disabled={posting || !form.category || loadingGrades || !grades.length}>
              <option value="" disabled>
                {!form.category ? "Choose a category first" : loadingGrades ? "Loading grades…" : grades.length ? "Choose your grade" : "No grades in this category yet"}
              </option>
              {grades.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
            <p className="lp-err-sm" role="alert">{errors.grade}</p>
          </div>
        </div>

        <button type="submit" className="lp-btn" disabled={posting} style={{ marginTop: 6 }}>
          {posting ? <><span className="lp-spin" aria-hidden="true" /> Creating your account…</> : "Create account"}
        </button>
        <p className="lp-foot">
          <span className="lp-req" aria-hidden="true">*</span> All fields are required · Already have an account?{" "}
          <button type="button" className="lp-link" onClick={() => navigate("/", { state: { fromTab: "signup" } })}>Log in</button>
        </p>
      </form>
    </AuthShell>
  );
};

export default Signup;
