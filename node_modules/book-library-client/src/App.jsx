import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { request } from './api';
import { useAuth } from './auth';

const emptyBook = { title: '', author: '', category: '', publishedYear: new Date().getFullYear() };

function AuthPage({ mode }) {
  const signup = mode === 'signup';
  const { signIn, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (user) navigate('/dashboard', { replace: true }); }, [user, navigate]);
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const data = await request(`/auth/${signup ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(form) });
      signIn(data); navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="auth-page"><section className="auth-card"><Link to="/login" className="brand">Shelf<span>.</span></Link><h1>{signup ? 'Create account' : 'Welcome back'}</h1><p>{signup ? 'Sign up to start your personal book library.' : 'Log in to open your personal book library.'}</p><form onSubmit={submit}>{signup && <label>Name<input required maxLength="80" autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name"/></label>}<label>Email<input type="email" required autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com"/></label><label>Password<input type="password" required minLength={signup ? 8 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder={signup ? 'At least 8 characters' : 'Your password'}/></label>{error && <div className="error">{error}</div>}<button className="button primary" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}</button></form><div className="auth-switch">{signup ? 'Already have an account?' : 'New here?'} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Create account'}</Link></div></section></main>;
}

function BookDialog({ book, onClose, onSave }) {
  const [form, setForm] = useState(book || emptyBook);
  return <div className="overlay" onMouseDown={event => event.target === event.currentTarget && onClose()}><form className="dialog" onSubmit={event => { event.preventDefault(); onSave({ ...form, publishedYear: Number(form.publishedYear) }); }}><button type="button" className="close" onClick={onClose}>×</button><h2>{book ? 'Edit book' : 'Add a book'}</h2><label>Title<input required maxLength="160" value={form.title} onChange={event => setForm({ ...form, title: event.target.value })}/></label><label>Author<input required maxLength="120" value={form.author} onChange={event => setForm({ ...form, author: event.target.value })}/></label><label>Category<input required maxLength="60" value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}/></label><label>Published year<input type="number" required min="0" max="2100" value={form.publishedYear} onChange={event => setForm({ ...form, publishedYear: event.target.value })}/></label><div className="dialog-actions"><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button className="button primary">{book ? 'Save' : 'Add book'}</button></div></form></div>;
}

function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const admin = user.role === 'admin';
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState('');
  async function loadBooks() {
    setLoading(true); setError('');
    try { const data = await request('/books'); setBooks(data.books); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadBooks(); }, []);
  const visibleBooks = books.filter(book => `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(search.toLowerCase()));
  async function saveBook(book) {
    const editing = Boolean(book._id);
    await request(editing ? `/books/${book._id}` : '/books', { method: editing ? 'PATCH' : 'POST', body: JSON.stringify(book) });
    setModal(null); await loadBooks();
  }
  async function removeBook(book) {
    if (!window.confirm(`Delete “${book.title}”?`)) return;
    try { await request(`/books/${book._id}`, { method: 'DELETE' }); setBooks(current => current.filter(item => item._id !== book._id)); }
    catch (err) { setError(err.message); }
  }
  return <main className="dashboard"><header className="header"><Link to="/dashboard" className="brand">Shelf<span>.</span></Link><div className="header-user"><span>{user.name} <small>{admin ? 'Admin' : 'User'}</small></span><button className="button secondary" onClick={() => { signOut(); navigate('/login'); }}>Log out</button></div></header><section className="page-content"><div className="page-title"><div><h1>{admin ? 'All books' : 'My books'}</h1><p>{admin ? 'Browse all books in the library.' : 'Manage your personal book collection.'}</p></div>{!admin && <button className="button primary" onClick={() => setModal({ kind: 'add' })}>+ Add book</button>}</div><div className="table-toolbar"><input className="search-input" placeholder="Search books…" value={search} onChange={event => setSearch(event.target.value)}/><span>{visibleBooks.length} {visibleBooks.length === 1 ? 'book' : 'books'}</span></div>{error && <div className="error page-error">{error} <button onClick={loadBooks}>Retry</button></div>}{loading ? <div className="loading">Loading books…</div> : <div className="table-wrap"><table><thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Published Year</th>{!admin && <th>Actions</th>}</tr></thead><tbody>{visibleBooks.map(book => <tr key={book._id}><td className="book-title">{book.title}</td><td>{book.author}</td><td><span className="category-chip">{book.category}</span></td><td>{book.publishedYear}</td>{!admin && <td className="actions"><button onClick={() => setModal(book)}>Edit</button><button className="delete-action" onClick={() => removeBook(book)}>Delete</button></td>}</tr>)}</tbody></table>{!visibleBooks.length && <div className="empty">{books.length ? 'No books match your search.' : admin ? 'No books have been added yet.' : 'Your library is empty. Add your first book to get started.'}</div>}</div>}</section>{modal && <BookDialog book={modal._id ? modal : null} onClose={() => setModal(null)} onSave={saveBook}/>}</main>;
}

export default { AuthPage, Dashboard };
