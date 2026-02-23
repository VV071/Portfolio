import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Trophy, FolderKanban, Video, Download, Eye,
    Plus, Trash2, Save, CheckCircle, AlertCircle, Copy,
    ChevronDown, ChevronUp, RotateCcw, Grip, Upload, Loader2,
    RefreshCw
} from 'lucide-react';
import {
    doc, setDoc, collection, getDocs,
    addDoc, deleteDoc, updateDoc, writeBatch, query, orderBy, onSnapshot
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import portfolioData from '../data/portfolio.json';
import achievementsData from '../data/achievements.json';
import projectsData from '../data/projects.json';
import videosData from '../data/videos.json';
import './AdminPanel.css';

// ── Helpers ──────────────────────────────────────────────────────────────────

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

// ── Toast ────────────────────────────────────────────────────────────────────
function Toast({ toasts }) {
    return (
        <div className="toast-stack">
            <AnimatePresence>
                {toasts.map(t => (
                    <motion.div
                        key={t.id}
                        className={`toast toast-${t.type}`}
                        initial={{ opacity: 0, x: 80 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 80 }}
                        transition={{ duration: 0.25 }}
                    >
                        {t.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                        {t.message}
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}

// ── Field components ──────────────────────────────────────────────────────────
function Field({ label, children, full }) {
    return (
        <div className={`form-group ${full ? 'full-width' : ''}`}>
            <label className="field-label">{label}</label>
            {children}
        </div>
    );
}

function Input({ value, onChange, placeholder, type = 'text' }) {
    return (
        <input
            className="cms-input"
            type={type}
            value={value ?? ''}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
        />
    );
}

function Textarea({ value, onChange, rows = 3, placeholder }) {
    return (
        <textarea
            className="cms-input cms-textarea"
            value={value ?? ''}
            onChange={e => onChange(e.target.value)}
            rows={rows}
            placeholder={placeholder}
        />
    );
}

// ── Collapsible item card ─────────────────────────────────────────────────────
function ItemCard({ title, subtitle, onDelete, children, defaultOpen = false }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className={`item-card ${open ? 'open' : ''}`}>
            <div className="item-card-header" onClick={() => setOpen(o => !o)}>
                <div className="item-card-grip"><Grip size={14} /></div>
                <div className="item-card-meta">
                    <span className="item-card-title">{title || 'Untitled'}</span>
                    {subtitle && <span className="item-card-sub">{subtitle}</span>}
                </div>
                <div className="item-card-actions" onClick={e => e.stopPropagation()}>
                    <button className="icon-btn danger" onClick={onDelete} title="Delete">
                        <Trash2 size={15} />
                    </button>
                    <button className="icon-btn" onClick={() => setOpen(o => !o)}>
                        {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                </div>
            </div>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        className="item-card-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                    >
                        <div className="item-card-inner">{children}</div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ── Media Upload Component (Images & Videos) ──────────────────────────────────
function MediaUpload({ url, onUploaded, type = 'image', label = 'Media' }) {
    const inputRef = useRef();
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState(url);

    useEffect(() => setPreview(url), [url]);

    const handleFile = async (file) => {
        if (!file || !storage) return;
        setUploading(true);
        try {
            const folder = type === 'video' ? 'videos' : 'images';
            const storageRef = ref(storage, `${folder}/${Date.now()}_${file.name}`);
            await uploadBytes(storageRef, file);
            const downloadUrl = await getDownloadURL(storageRef);
            setPreview(downloadUrl);
            onUploaded(downloadUrl);
        } catch (e) {
            console.error('Upload failed', e);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="photo-upload-area">
            <div className={`photo-preview-wrap ${type === 'video' ? 'video-preview' : ''}`}>
                {preview ? (
                    type === 'video' ? (
                        <video src={preview} className="photo-preview-img" muted playsInline />
                    ) : (
                        <img src={preview} alt="Preview" className="photo-preview-img" />
                    )
                ) : (
                    <span>{label} Preview</span>
                )}
            </div>
            <input
                ref={inputRef}
                type="file"
                accept={type === 'video' ? 'video/*' : 'image/*'}
                style={{ display: 'none' }}
                onChange={e => handleFile(e.target.files[0])}
            />
            <button
                className="cms-btn ghost sm"
                onClick={() => inputRef.current.click()}
                disabled={uploading || !storage}
            >
                {uploading ? <Loader2 size={15} className="spin" /> : <Upload size={15} />}
                {uploading ? 'Uploading…' : `Upload ${label}`}
            </button>
            {!storage && <p className="error-text">Firebase Storage not connected</p>}
            {preview && (
                <span className="photo-url-hint" title={preview}>
                    {preview.length > 50 ? '…' + preview.slice(-40) : preview}
                </span>
            )}
        </div>
    );
}

// ── TABS ──────────────────────────────────────────────────────────────────────

function PersonalTab({ personal, setPersonal, onSave, saving }) {
    const upd = (key, val) => setPersonal(p => ({ ...p, [key]: val }));
    const updSocial = (key, val) => setPersonal(p => ({ ...p, social: { ...p.social, [key]: val } }));

    return (
        <div className="tab-body">
            <div className="tab-section-title"><User size={18} /> Personal Information</div>
            <div className="form-grid">
                <Field label="Full Name">
                    <Input value={personal.name} onChange={v => upd('name', v)} placeholder="Your Name" />
                </Field>
                <Field label="Professional Title">
                    <Input value={personal.title} onChange={v => upd('title', v)} placeholder="Developer & Designer" />
                </Field>
                <Field label="Bio" full>
                    <Textarea value={personal.bio} onChange={v => upd('bio', v)} rows={4} placeholder="Tell your story…" />
                </Field>
                <Field label="Email">
                    <Input value={personal.email} onChange={v => upd('email', v)} placeholder="hello@you.com" />
                </Field>
                <Field label="Phone">
                    <Input value={personal.phone} onChange={v => upd('phone', v)} placeholder="+91 …" />
                </Field>
                <Field label="Profile Photo" full>
                    <MediaUpload
                        url={personal.photo}
                        onUploaded={url => upd('photo', url)}
                        label="Photo"
                    />
                </Field>
            </div>

            <div className="tab-section-title" style={{ marginTop: '2rem' }}>Social Links</div>
            <div className="form-grid">
                <Field label="LinkedIn URL">
                    <Input value={personal.social?.linkedin} onChange={v => updSocial('linkedin', v)} placeholder="https://linkedin.com/in/…" />
                </Field>
                <Field label="GitHub URL">
                    <Input value={personal.social?.github} onChange={v => updSocial('github', v)} placeholder="https://github.com/…" />
                </Field>
                <Field label="Twitter URL">
                    <Input value={personal.social?.twitter} onChange={v => updSocial('twitter', v)} placeholder="https://twitter.com/…" />
                </Field>
            </div>

            <div className="tab-actions">
                <button className="cms-btn primary" onClick={onSave} disabled={saving}>
                    {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                    {saving ? 'Saving…' : 'Save Personal Info'}
                </button>
            </div>
        </div>
    );
}

function AchievementsTab({ achievements, setAchievements, onSave, saving }) {
    const add = () => setAchievements(a => [{
        id: uid(), title: 'New Achievement', description: '', date: new Date().toISOString().slice(0, 7),
        icon: 'Trophy', category: 'Award', order: achievements.length,
    }, ...a]);
    const del = id => setAchievements(a => a.filter(x => x.id !== id));
    const upd = (id, key, val) => setAchievements(a => a.map(x => x.id === id ? { ...x, [key]: val } : x));

    return (
        <div className="tab-body">
            <div className="list-header">
                <div className="tab-section-title"><Trophy size={18} /> Achievements ({achievements.length})</div>
                <button className="cms-btn primary sm" onClick={add}><Plus size={15} /> Add</button>
            </div>
            <div className="items-list">
                {achievements.map((a, i) => (
                    <ItemCard key={a.id} title={a.title} subtitle={`${a.category} · ${a.date}`}
                        onDelete={() => del(a.id)} defaultOpen={i === 0}>
                        <div className="form-grid">
                            <Field label="Title"><Input value={a.title} onChange={v => upd(a.id, 'title', v)} /></Field>
                            <Field label="Icon (Lucide name)"><Input value={a.icon} onChange={v => upd(a.id, 'icon', v)} placeholder="Trophy" /></Field>
                            <Field label="Description" full><Textarea value={a.description} onChange={v => upd(a.id, 'description', v)} rows={2} /></Field>
                            <Field label="Date (YYYY-MM)"><Input value={a.date} onChange={v => upd(a.id, 'date', v)} /></Field>
                            <Field label="Category"><Input value={a.category} onChange={v => upd(a.id, 'category', v)} /></Field>
                        </div>
                    </ItemCard>
                ))}
            </div>
            <div className="tab-actions">
                <button className="cms-btn primary" onClick={onSave} disabled={saving}>
                    {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                    {saving ? 'Saving…' : 'Save Achievements'}
                </button>
            </div>
        </div>
    );
}

function ProjectsTab({ projects, setProjects, onSave, saving }) {
    const add = () => setProjects(p => [{
        id: uid(), name: 'New Project', description: '', techStack: [],
        liveUrl: '', githubUrl: '', thumbnail: '', category: 'Web App', order: projects.length,
    }, ...p]);
    const del = id => setProjects(p => p.filter(x => x.id !== id));
    const upd = (id, key, val) => setProjects(p => p.map(x => x.id === id ? { ...x, [key]: val } : x));

    return (
        <div className="tab-body">
            <div className="list-header">
                <div className="tab-section-title"><FolderKanban size={18} /> Projects ({projects.length})</div>
                <button className="cms-btn primary sm" onClick={add}><Plus size={15} /> Add</button>
            </div>
            <div className="items-list">
                {projects.map((p, i) => (
                    <ItemCard key={p.id} title={p.name} subtitle={p.category}
                        onDelete={() => del(p.id)} defaultOpen={i === 0}>
                        <div className="form-grid">
                            <Field label="Project Name"><Input value={p.name} onChange={v => upd(p.id, 'name', v)} /></Field>
                            <Field label="Category"><Input value={p.category} onChange={v => upd(p.id, 'category', v)} /></Field>
                            <Field label="Description" full><Textarea value={p.description} onChange={v => upd(p.id, 'description', v)} rows={3} /></Field>
                            <Field label="Tech Stack (comma-separated)" full>
                                <Input
                                    value={Array.isArray(p.techStack) ? p.techStack.join(', ') : p.techStack}
                                    onChange={v => upd(p.id, 'techStack', v.split(',').map(t => t.trim()).filter(Boolean))}
                                    placeholder="React, Three.js, Node.js"
                                />
                            </Field>
                            <Field label="Live URL"><Input value={p.liveUrl} onChange={v => upd(p.id, 'liveUrl', v)} /></Field>
                            <Field label="GitHub URL"><Input value={p.githubUrl} onChange={v => upd(p.id, 'githubUrl', v)} /></Field>
                            <Field label="Thumbnail URL" full>
                                <MediaUpload
                                    url={p.thumbnail}
                                    onUploaded={url => upd(p.id, 'thumbnail', url)}
                                    label="Thumbnail"
                                />
                            </Field>
                            <Field label="Project Video" full>
                                <MediaUpload
                                    url={p.videoUrl}
                                    onUploaded={url => upd(p.id, 'videoUrl', url)}
                                    type="video"
                                    label="Project Video"
                                />
                            </Field>
                        </div>
                    </ItemCard>
                ))}
            </div>
            <div className="tab-actions">
                <button className="cms-btn primary" onClick={onSave} disabled={saving}>
                    {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                    {saving ? 'Saving…' : 'Save Projects'}
                </button>
            </div>
        </div>
    );
}

function VideosTab({ videos, setVideos, personal, setPersonal, onSave, onSavePersonal, saving }) {
    const updPersonal = (key, val) => setPersonal(p => ({ ...p, [key]: val }));

    const add = () => setVideos(v => [{
        id: uid(), title: 'New Video', description: '',
        videoUrl: '', thumbnail: '', order: videos.length + 1,
    }, ...v]);
    const del = id => setVideos(v => v.filter(x => x.id !== id));
    const upd = (id, key, val) => setVideos(v => v.map(x => x.id === id ? { ...x, [key]: val } : x));

    return (
        <div className="tab-body">
            <div className="tab-section-title"><Video size={18} /> Main Showreel</div>
            <div className="item-card open" style={{ marginBottom: '2rem' }}>
                <div className="item-card-inner">
                    <Field label="Main Showreel Video" full>
                        <MediaUpload
                            url={personal.showreel}
                            onUploaded={url => updPersonal('showreel', url)}
                            type="video"
                            label="Showreel"
                        />
                    </Field>
                    <button className="cms-btn primary sm" onClick={onSavePersonal} disabled={saving} style={{ marginTop: '1rem' }}>
                        <Save size={14} /> Save Showreel
                    </button>
                </div>
            </div>

            <div className="list-header">
                <div className="tab-section-title"><Video size={18} /> Showcase Videos ({videos.length})</div>
                <button className="cms-btn primary sm" onClick={add}><Plus size={15} /> Add</button>
            </div>
            <div className="items-list">
                {videos.map((v, i) => (
                    <ItemCard key={v.id} title={v.title} subtitle={`Order: ${v.order}`}
                        onDelete={() => del(v.id)} defaultOpen={i === 0}>
                        <div className="form-grid">
                            <Field label="Title"><Input value={v.title} onChange={val => upd(v.id, 'title', val)} /></Field>
                            <Field label="Display Order"><Input type="number" value={v.order} onChange={val => upd(v.id, 'order', Number(val))} /></Field>
                            <Field label="Description" full><Textarea value={v.description} onChange={val => upd(v.id, 'description', val)} rows={2} /></Field>
                            <Field label="Video URL" full>
                                <MediaUpload
                                    url={v.videoUrl}
                                    onUploaded={url => upd(v.id, 'videoUrl', url)}
                                    type="video"
                                    label="Video"
                                />
                            </Field>
                            <Field label="Video Thumbnail" full>
                                <MediaUpload
                                    url={v.thumbnail}
                                    onUploaded={url => upd(v.id, 'thumbnail', url)}
                                    label="Thumbnail"
                                />
                            </Field>
                        </div>
                    </ItemCard>
                ))}
            </div>
            <div className="tab-actions">
                <button className="cms-btn primary" onClick={onSave} disabled={saving}>
                    {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                    {saving ? 'Saving…' : 'Save Videos'}
                </button>
            </div>
        </div>
    );
}

// ── MAIN ADMIN PANEL ──────────────────────────────────────────────────────────
const TABS = [
    { id: 'personal', label: 'Personal', Icon: User },
    { id: 'achievements', label: 'Achievements', Icon: Trophy },
    { id: 'projects', label: 'Projects', Icon: FolderKanban },
    { id: 'videos', label: 'Videos', Icon: Video },
];

export default function AdminPanel() {
    const [activeTab, setActiveTab] = useState('personal');
    const [personal, setPersonal] = useState(portfolioData.personal);
    const [achievements, setAchievements] = useState(achievementsData);
    const [projects, setProjects] = useState(projectsData);
    const [videos, setVideos] = useState(videosData);
    const [toasts, setToasts] = useState([]);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    const addToast = useCallback((message, type = 'success') => {
        const id = uid();
        setToasts(t => [...t, { id, message, type }]);
        setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
    }, []);

    // REAL-TIME FETCHING SYSTEM
    useEffect(() => {
        if (!db) {
            setLoading(false);
            addToast("Firebase not connected. Using local data.", "error");
            return;
        }

        const unsubs = [];
        setLoading(true);

        try {
            // Personal
            unsubs.push(onSnapshot(doc(db, 'portfolio', 'personal'), (snap) => {
                if (snap.exists()) setPersonal(snap.data());
                setLoading(false);
            }, (err) => {
                console.error("Personal fetch failed:", err);
                setLoading(false);
            }));

            // Collections (fetching manually for the initial "simultaneous" feel, or using snapshots)
            unsubs.push(onSnapshot(query(collection(db, 'achievements'), orderBy('order', 'asc')), (snap) => {
                if (!snap.empty) setAchievements(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            }));

            unsubs.push(onSnapshot(query(collection(db, 'projects'), orderBy('order', 'asc')), (snap) => {
                if (!snap.empty) setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            }));

            unsubs.push(onSnapshot(query(collection(db, 'videos'), orderBy('order', 'asc')), (snap) => {
                if (!snap.empty) setVideos(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            }));

        } catch (e) {
            console.error("Sync setup failed:", e);
            setLoading(false);
        }

        return () => unsubs.forEach(u => u());
    }, [addToast]);

    // ── Save helpers ────────────────────────────────────────────────────────────

    const savePersonal = async () => {
        if (!db) return;
        setSaving(true);
        try {
            await setDoc(doc(db, 'portfolio', 'personal'), personal);
            addToast('Personal info saved to Firebase ✓');
        } catch (e) {
            addToast('Save failed: ' + e.message, 'error');
        } finally { setSaving(false); }
    };

    const saveCollection = async (colName, items, label) => {
        if (!db) return;
        setSaving(true);
        try {
            const colRef = collection(db, colName);
            const existing = await getDocs(colRef);
            const existingIds = new Set(existing.docs.map(d => d.id));
            const newIds = new Set(items.map(i => i.id).filter(Boolean));

            const batch = writeBatch(db);

            // Delete removed docs
            existing.docs.forEach(d => {
                if (!newIds.has(d.id)) batch.delete(d.ref);
            });

            // Upsert each item
            for (const [idx, item] of items.entries()) {
                const { id, ...data } = item;
                const itemRef = id && existingIds.has(id)
                    ? doc(db, colName, id)
                    : doc(collection(db, colName));
                batch.set(itemRef, { ...data, order: idx });
            }

            await batch.commit();
            addToast(`${label} saved to Firebase ✓`);
        } catch (e) {
            addToast('Save failed: ' + e.message, 'error');
        } finally { setSaving(false); }
    };

    const resetToLocal = () => {
        if (!confirm('Revert current view to local defaults? (Must click Save to update Firebase)')) return;
        setPersonal(portfolioData.personal);
        setAchievements(achievementsData);
        setProjects(projectsData);
        setVideos(videosData);
        addToast('Reverted to local defaults in view', 'info');
    };

    const exportAll = () => {
        const data = {
            'portfolio.json': { personal },
            'achievements.json': achievements,
            'projects.json': projects,
            'videos.json': videos,
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'portfolio-export.json'; a.click();
        addToast('portfolio-export.json downloaded ✓');
    };

    const copyJSON = () => {
        const data = { personal, achievements, projects, videos };
        navigator.clipboard.writeText(JSON.stringify(data, null, 2));
        addToast('JSON copied to clipboard ✓');
    };

    return (
        <div className="cms-root">
            <Toast toasts={toasts} />

            {/* Sidebar */}
            <aside className="cms-sidebar">
                <div className="cms-logo">
                    <span className="cms-logo-mark">◈</span>
                    <span className="cms-logo-text">Portfolio<br /><small>CMS · Firebase</small></span>
                </div>

                <nav className="cms-nav">
                    {TABS.map(({ id, label, Icon }) => (
                        <button
                            key={id}
                            className={`cms-nav-item ${activeTab === id ? 'active' : ''}`}
                            onClick={() => setActiveTab(id)}
                        >
                            <Icon size={18} />
                            <span>{label}</span>
                            {activeTab === id && (
                                <motion.div className="cms-nav-indicator" layoutId="nav-indicator" />
                            )}
                        </button>
                    ))}
                </nav>

                <div className="cms-sidebar-footer">
                    <button className="cms-btn ghost sm" onClick={exportAll} title="Download JSON">
                        <Download size={15} /> Export
                    </button>
                    <button className="cms-btn ghost sm" onClick={copyJSON} title="Copy JSON">
                        <Copy size={15} /> Copy JSON
                    </button>
                    <button className="cms-btn ghost sm danger" onClick={resetToLocal} title="Revert to local defaults">
                        <RotateCcw size={15} /> Revert
                    </button>
                    <a href="/" className="cms-btn ghost sm" title="View portfolio">
                        <Eye size={15} /> View Site
                    </a>
                </div>
            </aside>

            {/* Main content */}
            <main className="cms-main">
                <div className="cms-topbar">
                    <div className="cms-topbar-title">
                        {TABS.find(t => t.id === activeTab)?.label}
                        {loading && <Loader2 size={18} className="spin" style={{ marginLeft: '1rem', display: 'inline' }} />}
                    </div>
                    <div className="cms-topbar-hint">
                        Sync: <strong>{db ? 'Online (Firebase)' : 'Offline'}</strong>
                    </div>
                    <button className="cms-btn ghost sm" onClick={() => window.location.reload()}>
                        <RefreshCw size={14} /> Force Refresh
                    </button>
                </div>

                <div className="cms-content">
                    <AnimatePresence mode="wait">
                        {loading ? (
                            <motion.div
                                className="loading-state"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <div className="loader-ring"></div>
                                <p>Fetching from Firebase...</p>
                            </motion.div>
                        ) : (
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -14 }}
                                transition={{ duration: 0.2 }}
                            >
                                {activeTab === 'personal' && (
                                    <PersonalTab personal={personal} setPersonal={setPersonal}
                                        onSave={savePersonal} saving={saving} />
                                )}
                                {activeTab === 'achievements' && (
                                    <AchievementsTab achievements={achievements} setAchievements={setAchievements}
                                        onSave={() => saveCollection('achievements', achievements, 'Achievements')} saving={saving} />
                                )}
                                {activeTab === 'projects' && (
                                    <ProjectsTab projects={projects} setProjects={setProjects}
                                        onSave={() => saveCollection('projects', projects, 'Projects')} saving={saving} />
                                )}
                                {activeTab === 'videos' && (
                                    <VideosTab
                                        videos={videos}
                                        setVideos={setVideos}
                                        personal={personal}
                                        setPersonal={setPersonal}
                                        onSave={() => saveCollection('videos', videos, 'Videos')}
                                        onSavePersonal={savePersonal}
                                        saving={saving}
                                    />
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}
