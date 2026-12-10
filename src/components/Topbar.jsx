import { useState } from 'react'
import { Bell, ChevronDown, Command, Menu, Search } from 'lucide-react'

export default function Topbar({ page, search, setSearch, onMenu, onSignOut, user, fullName, role }) {
  const [notice, setNotice] = useState(false)
  const [profile, setProfile] = useState(false)
  const displayName = fullName || user?.email || 'HireFlow account'
  const roleLabel = role === 'recruiter' ? 'Recruiter' : role === 'job_seeker' ? 'Job Seeker' : 'Member'
  const initials = (fullName || user?.email || 'HF').split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('')

  return <header className="topbar">
    <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open workspace navigation"><Menu size={20} /></button>
    <div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div>
    <div className="top-actions">
      <label className="global-search"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search anything..." aria-label="Search workspace" /><kbd><Command size={11} /> K</kbd></label>
      <div className="dropdown-wrap"><button className="icon-btn notification-btn" onClick={() => { setNotice(!notice); setProfile(false) }} aria-label="Notifications"><Bell size={18} /><i /></button>{notice && <div className="popover notice-pop"><b>Notifications</b><div className="notice-item"><span className="notice-dot" /> <span><strong>New application received</strong><small>Olivia applied for Senior Designer · 8m ago</small></span></div><div className="notice-item"><span className="notice-dot cyan" /><span><strong>Interview scheduled</strong><small>Tomorrow at 10:30 AM · 1h ago</small></span></div><button className="popover-link" onClick={() => setNotice(false)}>Mark all as read</button></div>}</div>
      <div className="dropdown-wrap"><button className="profile-trigger" onClick={() => { setProfile(!profile); setNotice(false) }} aria-label="Account menu"><span className="avatar profile-avatar">{initials}</span><ChevronDown size={14} /></button>{profile && <div className="popover profile-pop"><b>{displayName}</b><small>{roleLabel}</small><small>{user?.email}</small><button onClick={() => setProfile(false)}>My profile</button><button onClick={() => setProfile(false)}>Account settings</button><button onClick={() => { setProfile(false); onSignOut() }}>Sign out</button></div>}</div>
    </div>
  </header>
}
