import { useState } from 'react'
import { Search, Plus, Check } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import { Dashboard, JobsPage, CompaniesPage, CandidatesPage, RecruitersPage, ApplicationsPage, ReportsPage, SettingsPage } from './pages/Pages'

const pages={Overview:Dashboard,Jobs:JobsPage,Companies:CompaniesPage,Candidates:CandidatesPage,Recruiters:RecruitersPage,Applications:ApplicationsPage,Reports:ReportsPage,Settings:SettingsPage}
export default function App(){const [page,setPage]=useState('Overview'),[search,setSearch]=useState(''),[menu,setMenu]=useState(false),[toastText,setToastText]=useState('');const Page=pages[page];const toast=message=>{setToastText(message);window.setTimeout(()=>setToastText(''),3000)};return <div className="app-shell"><Sidebar page={page} setPage={p=>{setPage(p);setSearch('')}} open={menu} onClose={()=>setMenu(false)}/><main className="main-area"><Topbar page={page} search={search} setSearch={setSearch} onMenu={()=>setMenu(true)} onCreate={()=>setPage('Jobs')}/><div className="page-content"><Page search={search} setPage={setPage} toast={toast}/></div></main>{toastText&&<div className="toast"><span><Check size={15}/></span>{toastText}<button onClick={()=>setToastText('')}>×</button></div>}</div>}
