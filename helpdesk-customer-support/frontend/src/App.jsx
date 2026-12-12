import React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Headset, LayoutDashboard, Ticket, Plus, Search, RefreshCw,
  CheckCircle2, AlertCircle, Trash2, Pencil, Filter, LifeBuoy,
  X, Clock3
} from 'lucide-react';
import { api } from './api';

const EMPTY = {
  customerName: '',
  customerEmail: '',
  subject: '',
  description: '',
  priority: 'MEDIUM',
  status: 'OPEN',
  assignee: ''
};

const STATUS = {
  OPEN: 'Open',
  IN_PROGRESS: 'In progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed'
};

const date = value =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
    : '—';

function Stat({ label, value, icon: Icon, tone }) {
  return (
    <div className="stat">
      <div className={`stat-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <div>
        <p>{label}</p>
        <strong>{value ?? '—'}</strong>
      </div>
    </div>
  );
}

function TicketDialog({ ticket, onClose, onSave, saving }) {
  const [form, setForm] = useState(ticket || EMPTY);
  const [error, setError] = useState('');

  const change = e =>
    setForm(old => ({
      ...old,
      [e.target.name]: e.target.value
    }));

  const submit = async e => {
    e.preventDefault();
    setError('');

    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="backdrop" onMouseDown={onClose}>
      <section
        className="dialog"
        onMouseDown={e => e.stopPropagation()}
      >
        <header className="dialog-head">
          <div>
            <span className="eyebrow">TICKET WORKSPACE</span>
            <h2>{ticket ? 'Update ticket' : 'Create new ticket'}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={19} />
          </button>
        </header>

        <form className="ticket-form" onSubmit={submit}>
          <div className="form-grid">
            <label>
              Customer name
              <input
                name="customerName"
                value={form.customerName}
                onChange={change}
                maxLength="100"
                required
              />
            </label>

            <label>
              Customer email
              <input
                name="customerEmail"
                type="email"
                value={form.customerEmail}
                onChange={change}
                maxLength="160"
                required
              />
            </label>
          </div>

          <label>
            Subject
            <input
              name="subject"
              value={form.subject}
              onChange={change}
              maxLength="180"
              required
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              rows="4"
              value={form.description}
              onChange={change}
              maxLength="3000"
              required
            />
          </label>

          <div className="form-grid three">
            <label>
              Priority
              <select
                name="priority"
                value={form.priority}
                onChange={change}
              >
                {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map(x => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select
                name="status"
                value={form.status}
                onChange={change}
              >
                {Object.entries(STATUS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </label>

            <label>
              Assignee
              <input
                name="assignee"
                value={form.assignee || ''}
                onChange={change}
                placeholder="Support Team"
                maxLength="100"
              />
            </label>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="dialog-actions">
            <button
              type="button"
              className="btn secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button className="btn primary" disabled={saving}>
              {saving
                ? 'Saving…'
                : ticket
                  ? 'Save changes'
                  : 'Create ticket'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  const isAdmin = user.role === 'ADMIN';

  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [dialog, setDialog] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [rows, counts] = await Promise.all([
        api.getTickets({ search, status, priority }),
        api.getStats()
      ]);

      setTickets(rows);
      setStats(counts);
    } catch (err) {
      setError(
        `${err.message}. Check that the backend and PostgreSQL are running.`
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, priority]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async data => {
    setSaving(true);

    try {
      if (dialog?.id) {
        await api.updateTicket(dialog.id, data);
      } else {
        await api.createTicket(data);
      }

      setDialog(null);
      setNotice(dialog?.id ? 'Ticket updated.' : 'Ticket created.');
      await load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async ticket => {
    if (!window.confirm(`Delete ticket #${ticket.id}? This cannot be undone.`)) {
      return;
    }

    try {
      await api.deleteTicket(ticket.id);
      setNotice(`Ticket #${ticket.id} deleted.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const resolveTicket = async ticket => {
    try {
      const updated = await api.updateTicket(ticket.id, {
        customerName: ticket.customerName,
        customerEmail: ticket.customerEmail,
        subject: ticket.subject,
        description: ticket.description,
        priority: ticket.priority,
        status: 'RESOLVED',
        assignee: ticket.assignee || ''
      });

      console.log('Resolved ticket response:', updated);

      setNotice(`Ticket #${ticket.id} marked as resolved.`);
      await load();
    } catch (err) {
      console.error('Resolve error:', err);
      setError(`Could not resolve ticket: ${err.message}`);
    }
  };

  const urgent = useMemo(
    () => tickets.filter(t => t.priority === 'URGENT').length,
    [tickets]
  );

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Headset size={21} /></div>
          <span>helpdesk<span className="dot">.</span></span>
        </div>

        <div className="side-label">
          {isAdmin ? 'ADMIN WORKSPACE' : 'AGENT WORKSPACE'}
        </div>

        <nav>
          <a className="nav active">
            <LayoutDashboard size={18} />Overview
          </a>
          <a className="nav">
            <Ticket size={18} />All tickets <b>{stats.total ?? 0}</b>
          </a>
        </nav>

        <div className="side-bottom">
          <div className="help-card">
            <div className="help-icon"><LifeBuoy size={18} /></div>
            <strong>Need a hand?</strong>
            <p>Keep every customer conversation moving.</p>
          </div>

          <div className="profile">
            <div className="avatar">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <strong>{user.name}</strong>
              <small>{user.role.replace('_', ' ')}</small>
            </div>
            <button className="logout-link" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="crumb">
            Workspace <span>/</span> <strong>Overview</strong>
          </div>

          <div className="top-right">
            <span><i /> System workspace</span>
            <div className="avatar small">ST</div>
          </div>
        </header>

        <div className="page">
          <section className="welcome">
            <div>
              <span className="eyebrow">
                {isAdmin ? 'ADMINISTRATION' : 'SUPPORT OPERATIONS'}
              </span>

              <h1>
                {isAdmin ? 'Admin Dashboard' : `Welcome, ${user.name}`}
                {' '}<em>✦</em>
              </h1>

              <p>
                {isAdmin
                  ? 'Monitor support operations and manage all customer tickets.'
                  : 'Manage your assigned tickets and help customers.'}
              </p>
            </div>

            <button
              className="btn primary"
              onClick={() => setDialog({})}
            >
              <Plus size={17} />New ticket
            </button>
          </section>

          {notice && (
            <div className="notice">
              <CheckCircle2 size={16} />
              {notice}
              <button onClick={() => setNotice('')}>
                <X size={15} />
              </button>
            </div>
          )}

          {error && (
            <div className="error-banner">
              <AlertCircle size={17} />
              <span>{error}</span>
              <button onClick={load}>Retry</button>
            </div>
          )}

          <section className="stats">
            <Stat
              label="Total tickets"
              value={stats.total}
              icon={Ticket}
              tone="purple"
            />

            <Stat
              label="Open tickets"
              value={stats.open}
              icon={Clock3}
              tone="blue"
            />

            <Stat
              label="In progress"
              value={stats.in_progress}
              icon={RefreshCw}
              tone="orange"
            />

            <Stat
              label="Resolved"
              value={stats.resolved}
              icon={CheckCircle2}
              tone="green"
            />
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Ticket overview</h2>
                <p>Manage and track customer requests</p>
              </div>

              <button
                className="icon-btn"
                onClick={load}
                title="Refresh"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            <div className="toolbar">
              <div className="search">
                <Search size={17} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search tickets, customers..."
                />
              </div>

              <div className="filter">
                <Filter size={15} />
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <option value="">All statuses</option>
                  {Object.entries(STATUS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              <div className="filter">
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                >
                  <option value="">All priorities</option>
                  {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>REQUEST</th>
                    <th>CUSTOMER</th>
                    <th>PRIORITY</th>
                    <th>STATUS</th>
                    <th>ASSIGNEE</th>
                    <th>CREATED</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="empty">
                        Loading tickets…
                      </td>
                    </tr>
                  ) : tickets.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="empty">
                        <div className="empty-icon">
                          <Ticket size={22} />
                        </div>
                        <strong>No tickets found</strong>
                        <span>
                          Create a ticket or adjust your filters.
                        </span>
                      </td>
                    </tr>
                  ) : (
                    tickets.map(t => (
                      <tr key={t.id}>
                        <td>
                          <div className="request">
                            <small>
                              #{String(t.id).padStart(4, '0')}
                            </small>
                            <strong>{t.subject}</strong>
                          </div>
                        </td>

                        <td>
                          <div className="customer">
                            <strong>{t.customerName}</strong>
                            <span>{t.customerEmail}</span>
                          </div>
                        </td>

                        <td>
                          <span className={`priority ${t.priority.toLowerCase()}`}>
                            <i />{t.priority}
                          </span>
                        </td>

                        <td>
                          <span className={`status ${t.status.toLowerCase()}`}>
                            {STATUS[t.status]}
                          </span>
                        </td>

                        <td className="muted">
                          {t.assignee || 'Unassigned'}
                        </td>

                        <td className="muted">
                          {date(t.createdAt)}
                        </td>

                        <td>
                          <div className="row-actions">
                            <button
                              title="Edit"
                              onClick={() => setDialog(t)}
                            >
                              <Pencil size={15} />
                            </button>

                            {t.status !== 'RESOLVED' && (
                              <button
                                title="Resolve"
                                onClick={() => resolveTicket(t)}
                              >
                                <CheckCircle2 size={15} />
                              </button>
                            )}

                            {isAdmin && (
                              <button
                                title="Delete"
                                onClick={() => remove(t)}
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-foot">
              <span>
                Showing {tickets.length} ticket
                {tickets.length === 1 ? '' : 's'}
              </span>

              <span>{urgent} urgent in current results</span>
            </div>
          </section>

          <footer>
            HelpDesk Support Workspace
            <span>•</span>
            Built for better customer experiences
          </footer>
        </div>
      </main>

      {dialog && (
        <TicketDialog
          ticket={dialog.id ? dialog : null}
          onClose={() => setDialog(null)}
          onSave={save}
          saving={saving}
        />
      )}
    </div>
  );
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const result =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ name, email, password });

      localStorage.setItem('helpdesk_token', result.token);

      const user = {
        id: result.id,
        name: result.name,
        email: result.email,
        role: result.role
      };

      localStorage.setItem('helpdesk_user', JSON.stringify(user));
      onAuth(user);

    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">

        <div className="auth-brand">
          <span className="auth-brand-icon">
            <Headset size={22} />
          </span>
          <b>helpdesk<span>.</span></b>
        </div>

        <span className="eyebrow">SUPPORT OPERATIONS</span>

        <h1>
          {mode === 'login'
            ? 'Welcome back'
            : 'Create your account'}
        </h1>

        <p>
          {mode === 'login'
            ? 'Sign in to manage your support workspace.'
            : 'Register as a support agent to get started.'}
        </p>

        <form onSubmit={submit}>

          {mode === 'register' && (
            <label>
              Full name
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                required
                maxLength="80"
                autoComplete="name"
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength="8"
              autoComplete={
                mode === 'login'
                  ? 'current-password'
                  : 'new-password'
              }
            />
          </label>

          {mode === 'register' && (
            <small className="password-hint">
              Use at least 8 characters. New registrations receive
              the Support Agent role.
            </small>
          )}

          {error && (
            <div className="form-error">{error}</div>
          )}

          <button
            className="btn primary auth-submit"
            disabled={busy}
          >
            {busy
              ? 'Please wait…'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>

        </form>

        <div className="auth-switch">
          {mode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}

          {' '}

          <button
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Register' : 'Sign in'}
          </button>
        </div>

      </section>
    </main>
  );
}

export default function App() {

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('helpdesk_user') || 'null'
      );
    } catch {
      return null;
    }
  });

  const logout = () => {
    localStorage.removeItem('helpdesk_token');
    localStorage.removeItem('helpdesk_user');
    setUser(null);
  };

  return user
    ? <Dashboard user={user} onLogout={logout} />
    : <AuthScreen onAuth={setUser} />;
}