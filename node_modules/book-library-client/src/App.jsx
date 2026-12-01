import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  Command,
  Compass,
  Library,
  LogOut,
  Plus,
  Search,
  Settings2,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import { request } from "./api";
import { useAuth } from "./auth";

const categoryColors = {
  Fiction: "#ead9c6",
  Nonfiction: "#d9e5d6",
  Fantasy: "#e0d9ed",
  Mystery: "#e8ddc8",
  Romance: "#efd9da",
  History: "#d8e1e8",
  Science: "#d8e7e5",
  Biography: "#e7e1d3",
};
const initialBook = {
  title: "",
  author: "",
  category: "",
  publishedYear: new Date().getFullYear(),
};

function Logo() {
  return (
    <Link to="/dashboard" className="brand">
      <span className="brand-icon">
        <BookOpen size={17} />
      </span>
      <span>
        shelf<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}

function AuthPage({ mode }) {
  const signup = mode === "signup";
  const { signIn, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);
  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await request(`/auth/${signup ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      signIn(data);
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-layout">
      <section className="auth-story">
        <div className="story-top">
          <Logo />
          <span className="story-label">A quieter corner of the internet</span>
        </div>
        <div className="story-content">
          <span className="eyebrow">
            <Sparkles size={14} /> YOUR BOOKS, BEAUTIFULLY KEPT
          </span>
          <h1>
            A home for every
            <br />
            <em>story you love.</em>
          </h1>
          <p>
            Keep your reading life close. Gather the books you’ve read, the ones
            you’re reading, and all the ones still waiting.
          </p>
          <div className="book-stack">
            <div className="stack-book stack-one">
              <span>
                THE ART
                <br />
                OF NOTICING
              </span>
              <small>ROB WALKER</small>
            </div>
            <div className="stack-book stack-two">
              <span>
                ON
                <br />
                READING
              </span>
              <small>VIRGINIA WOOLF</small>
            </div>
            <div className="stack-book stack-three">
              <span>
                GARDENS
                <br />
                OF THE MIND
              </span>
              <small>ELIZABETH GILBERT</small>
            </div>
            <div className="stack-spark">✳</div>
          </div>
        </div>
        <div className="story-foot">
          <span>Made for the love of a good book</span>
          <span>✳ &nbsp; Est. for readers, always</span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="mobile-brand">
          <Logo />
        </div>
        <div className="auth-card">
          <div className="auth-heading">
            <span className="eyebrow">
              {signup ? "START YOUR SHELF" : "WELCOME BACK"}
            </span>
            <h2>{signup ? "Create your account" : "Good to see you again."}</h2>
            <p>
              {signup
                ? "Your personal library is just a few details away."
                : "Your books have been keeping your place."}
            </p>
          </div>
          <form onSubmit={submit} className="auth-form">
            {signup && (
              <label>
                Your name
                <input
                  autoComplete="name"
                  required
                  maxLength="80"
                  placeholder="How should we call you?"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 8 : undefined}
                required
                placeholder={
                  signup ? "At least 8 characters" : "Enter your password"
                }
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </label>
            {error && <div className="form-error">{error}</div>}
            <button className="button button-dark full-width" disabled={busy}>
              {busy ? "One moment…" : signup ? "Create my account" : "Sign in"}
              <ArrowRight size={16} />
            </button>
          </form>
          <div className="auth-switch">
            {signup ? "Already have an account?" : "New to Shelf?"}{" "}
            <Link to={signup ? "/login" : "/signup"}>
              {signup ? "Sign in" : "Create an account"}
            </Link>
          </div>
          <div className="auth-note">
            <Shield size={15} /> Your library is private, always.
          </div>
        </div>
        <div className="panel-footer">
          By continuing, you agree to keep making room on your bookshelves.
        </div>
      </section>
    </main>
  );
}

function BookModal({ book, onClose, onSave }) {
  const [form, setForm] = useState(book || initialBook);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave({ ...form, publishedYear: Number(form.publishedYear) });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section className="book-modal">
        <div className="modal-top">
          <div>
            <span className="eyebrow">
              {book ? "UPDATE YOUR LIBRARY" : "MAKE IT YOURS"}
            </span>
            <h2>{book ? "Edit book details" : "Add a book"}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>
        <p className="modal-intro">
          {book
            ? "A small edit is all it takes."
            : "Every good shelf starts somewhere."}
        </p>
        <form className="book-form" onSubmit={submit}>
          <label>
            Book title
            <input
              autoFocus
              required
              maxLength="160"
              placeholder="The name on the cover"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label>
            Author
            <input
              required
              maxLength="120"
              placeholder="Who wrote it?"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
            />
          </label>
          <div className="form-row">
            <label>
              Category
              <input
                required
                maxLength="60"
                placeholder="e.g. Fiction"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </label>
            <label>
              Published year
              <input
                type="number"
                required
                min="0"
                max="2100"
                value={form.publishedYear}
                onChange={(e) =>
                  setForm({ ...form, publishedYear: e.target.value })
                }
              />
            </label>
          </div>
          {error && <div className="form-error">{error}</div>}
          <div className="modal-actions">
            <button
              type="button"
              className="button button-light"
              onClick={onClose}
            >
              Cancel
            </button>
            <button className="button button-dark" disabled={busy}>
              {busy ? "Saving…" : book ? "Save changes" : "Add to my shelf"}
              <ArrowRight size={15} />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function BookCover({ book, index }) {
  const palettes = [
    ["#d6e2d1", "#405641"],
    ["#ecdfca", "#795e43"],
    ["#e6d7dc", "#734d59"],
    ["#d6dfe7", "#435b70"],
    ["#e3dcce", "#675949"],
  ];
  const [bg, ink] = palettes[index % palettes.length];
  return (
    <div className="cover-wrap">
      <div
        className="book-cover"
        style={{ "--cover-bg": bg, "--cover-ink": ink }}
      >
        <span className="cover-mark">✳</span>
        <span className="cover-title">{book.title}</span>
        <span className="cover-author">{book.author}</span>
        <span className="cover-bottom">S H E L F &nbsp; E D I T I O N</span>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const admin = user.role === "admin";
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState("grid");
  const [notice, setNotice] = useState("");
  async function loadBooks() {
    setLoading(true);
    setError("");
    try {
      const data = await request("/books");
      setBooks(data.books);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadBooks();
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(timer);
  }, [notice]);
  const categories = useMemo(
    () => ["All categories", ...new Set(books.map((book) => book.category))],
    [books],
  );
  const filtered = useMemo(
    () =>
      books
        .filter(
          (book) =>
            (category === "All categories" || book.category === category) &&
            `${book.title} ${book.author} ${book.category}`
              .toLowerCase()
              .includes(query.toLowerCase()),
        )
        .sort((a, b) =>
          sort === "oldest"
            ? a.publishedYear - b.publishedYear
            : sort === "title"
              ? a.title.localeCompare(b.title)
              : new Date(b.createdAt) - new Date(a.createdAt),
        ),
    [books, category, query, sort],
  );
  async function saveBook(book) {
    const editing = Boolean(book._id);
    await request(editing ? `/books/${book._id}` : "/books", {
      method: editing ? "PATCH" : "POST",
      body: JSON.stringify(book),
    });
    await loadBooks();
    setNotice(editing ? "Book details updated" : "Added to your shelf");
  }
  async function deleteBook(book) {
    if (!window.confirm(`Remove “${book.title}” from your shelf?`)) return;
    try {
      await request(`/books/${book._id}`, { method: "DELETE" });
      setBooks((current) => current.filter((item) => item._id !== book._id));
      setNotice("Book removed from your shelf");
    } catch (err) {
      setError(err.message);
    }
  }
  const firstName = user.name.trim().split(/\s+/)[0];
  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Logo />
        </div>
        <div className="side-caption">YOUR SPACE</div>
        <button className="side-link active">
          <Library size={17} />
          <span>My library</span>
          <span className="side-count">{books.length}</span>
        </button>
        <button
          className="side-link"
          onClick={() => {
            setCategory("All categories");
            setQuery("");
          }}
        >
          <Compass size={17} />
          <span>Discover</span>
          <span className="side-coming">SOON</span>
        </button>
        <div className="sidebar-bottom">
          <div className="side-caption">A LITTLE REMINDER</div>
          <div className="reading-note">
            <span className="note-icon">✳</span>
            <p>
              “A reader lives
              <br />a thousand lives
              <br />
              before he dies.”
            </p>
            <span>— George R. R. Martin</span>
          </div>
          <button className="side-link help-link">
            <CircleHelp size={17} />
            <span>Need a hand?</span>
            <ArrowRight size={14} />
          </button>
          <div className="profile-mini">
            <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
            <div className="profile-meta">
              <strong>{user.name}</strong>
              <span>{admin ? "Administrator" : "Member"}</span>
            </div>
            <button
              className="icon-button logout-icon"
              title="Sign out"
              onClick={() => {
                signOut();
                navigate("/login");
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      <main className="dashboard-main">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>YOUR SPACE</span>
            <span className="crumb-slash">/</span>
            <strong>My library</strong>
          </div>
          <div className="topbar-right">
            {admin && (
              <span className="admin-chip">
                <Shield size={13} /> ADMIN VIEW
              </span>
            )}
            <button
              className="top-avatar"
              title="Sign out"
              onClick={() => {
                signOut();
                navigate("/login");
              }}
            >
              {user.name.slice(0, 1).toUpperCase()}
            </button>
          </div>
        </header>
        <div className="dashboard-content">
          <section className="welcome-row">
            <div>
              <span className="eyebrow">MONDAY, YOUR SHELF IS WAITING</span>
              <h1>
                Hello, {firstName}
                <span className="hello-period">.</span>
              </h1>
              <p className="welcome-sub">
                {admin
                  ? "A little window into what everyone’s reading."
                  : "A little room for all the stories you’re carrying."}
              </p>
            </div>
            {!admin && (
              <button
                className="button button-dark add-button"
                onClick={() => setModal({ kind: "add" })}
              >
                <Plus size={17} /> Add a book
              </button>
            )}
          </section>
          <section className="shelf-summary">
            <div className="summary-copy">
              <span className="summary-kicker">
                <BookMarked size={15} /> YOUR COLLECTION
              </span>
              <h2>
                {books.length === 1
                  ? "One story on your shelf."
                  : `${books.length} ${books.length === 1 ? "book" : "books"} on your shelf.`}
              </h2>
              <p>
                {admin
                  ? "All the books, gathered in one place."
                  : books.length
                    ? "Every one of them, a world of its own."
                    : "Your shelf is ready for its very first story."}
              </p>
            </div>
            <div className="summary-art">
              <div className="art-sun" />
              <div className="art-book art-book-back" />
              <div className="art-book art-book-front">
                <span>
                  READ
                  <br />A LITTLE
                </span>
                <small>EVERY DAY</small>
              </div>
              <div className="art-stem">⌁</div>
            </div>
            <span className="summary-corner">
              A GOOD PLACE TO BEGIN&nbsp; ↗
            </span>
          </section>
          <section className="collection-section">
            <div className="collection-heading">
              <div>
                <span className="eyebrow">THE COLLECTION</span>
                <h2>{admin ? "Everyone’s books" : "Your bookshelf"}</h2>
              </div>
              <button className="text-action" onClick={loadBooks}>
                Refresh <ArrowDownUp size={14} />
              </button>
            </div>
            <div className="toolbar">
              <label className="search-box">
                <Search size={16} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find a book or author…"
                />
                <kbd>⌘ K</kbd>
              </label>
              <div className="toolbar-controls">
                <label className="select-wrap">
                  <Settings2 size={15} />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    aria-label="Filter by category"
                  >
                    {categories.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </label>
                <label className="select-wrap sort-wrap">
                  <ArrowDownUp size={14} />
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    aria-label="Sort books"
                  >
                    <option value="newest">Recently added</option>
                    <option value="oldest">Oldest published</option>
                    <option value="title">Title A–Z</option>
                  </select>
                  <ChevronDown size={14} />
                </label>
                <div className="view-toggle">
                  <button
                    className={view === "grid" ? "selected" : ""}
                    onClick={() => setView("grid")}
                    aria-label="Grid view"
                  >
                    <span className="grid-glyph">▦</span>
                  </button>
                  <button
                    className={view === "list" ? "selected" : ""}
                    onClick={() => setView("list")}
                    aria-label="List view"
                  >
                    <span className="list-glyph">☰</span>
                  </button>
                </div>
              </div>
            </div>
            {error && (
              <div className="page-error">
                {error} <button onClick={loadBooks}>Try again</button>
              </div>
            )}
            {loading ? (
              <div className="book-grid">
                {[1, 2, 3].map((i) => (
                  <div className="book-skeleton" key={i} />
                ))}
              </div>
            ) : filtered.length ? (
              <div className={view === "grid" ? "book-grid" : "book-list"}>
                {filtered.map((book, index) => (
                  <article className="book-card" key={book._id}>
                    <BookCover book={book} index={index} />
                    <div className="book-info">
                      <span
                        className="category-tag"
                        style={{
                          "--tag-color":
                            categoryColors[book.category] || "#e6e1d7",
                        }}
                      >
                        {book.category}
                      </span>
                      <h3>{book.title}</h3>
                      <p className="book-author">by {book.author}</p>
                      <div className="book-meta">
                        <span>{book.publishedYear}</span>
                        {admin && book.owner && (
                          <span className="owner-name">
                            Added by {book.owner.name}
                          </span>
                        )}
                        {!admin && (
                          <div className="card-actions">
                            <button
                              onClick={() => setModal({ kind: "edit", book })}
                            >
                              Edit
                            </button>
                            <button onClick={() => deleteBook(book)}>
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-mark">✳</span>
                <h3>
                  {books.length
                    ? "Nothing on this page."
                    : "A shelf full of possibility."}
                </h3>
                <p>
                  {books.length
                    ? "Try another search or category."
                    : admin
                      ? "No books have been added yet."
                      : "That first book is always the best one."}
                </p>
                {!books.length && !admin && (
                  <button
                    className="button button-dark"
                    onClick={() => setModal({ kind: "add" })}
                  >
                    <Plus size={16} /> Add your first book
                  </button>
                )}
              </div>
            )}
            <div className="collection-foot">
              <span>
                Showing {filtered.length} of {books.length}{" "}
                {books.length === 1 ? "book" : "books"}
              </span>
              <span>
                Every shelf tells a story <span className="foot-star">✳</span>
              </span>
            </div>
          </section>
        </div>
        <footer className="main-footer">
          <span>© 2026 Shelf Library</span>
          <span>
            Made slowly, for readers <span>✳</span>
          </span>
        </footer>
      </main>
      {modal && (
        <BookModal
          book={modal.book}
          onClose={() => setModal(null)}
          onSave={saveBook}
        />
      )}
      {notice && (
        <div className="toast">
          <span>
            <Check size={14} />
          </span>
          {notice}
        </div>
      )}
    </div>
  );
}

export default { AuthPage, Dashboard };
