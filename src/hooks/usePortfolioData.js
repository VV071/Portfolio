import { useState, useEffect } from 'react';
import {
    collection, doc, onSnapshot, orderBy, query,
} from 'firebase/firestore';
import { db } from '../firebase';
import portfolioData from '../data/portfolio.json';
import achievementsData from '../data/achievements.json';
import projectsData from '../data/projects.json';
import videosData from '../data/videos.json';

export const DATA_UPDATED_EVENT = 'portfolioDataUpdated';

export function notifyDataUpdated(key) {
    window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT, { detail: { key } }));
}

export function usePortfolioData() {
    const [personal, setPersonal] = useState(portfolioData?.personal || {});
    const [achievements, setAchievements] = useState(achievementsData || []);
    const [projects, setProjects] = useState(projectsData || []);
    const [videos, setVideos] = useState(videosData || []);

    useEffect(() => {
        // If Firebase is not initialized, stick with static data
        if (!db) return;

        const unsubs = [];

        try {
            // Personal
            const personalRef = doc(db, 'portfolio', 'personal');
            unsubs.push(
                onSnapshot(personalRef, (snap) => {
                    if (snap.exists()) setPersonal(snap.data());
                }, (err) => console.warn("Firestore snapshot error (personal):", err))
            );

            // Achievements
            const achQ = query(collection(db, 'achievements'), orderBy('order', 'asc'));
            unsubs.push(
                onSnapshot(achQ, (snap) => {
                    if (!snap.empty) setAchievements(snap.docs.map(d => ({ id: d.id, ...d.data() })));
                }, (err) => console.warn("Firestore snapshot error (achievements):", err))
            );

            // Projects
            const projQ = query(collection(db, 'projects'), orderBy('order', 'asc'));
            unsubs.push(
                onSnapshot(projQ, (snap) => {
                    if (!snap.empty) setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
                }, (err) => console.warn("Firestore snapshot error (projects):", err))
            );

            // Videos
            const vidQ = query(collection(db, 'videos'), orderBy('order', 'asc'));
            unsubs.push(
                onSnapshot(vidQ, (snap) => {
                    if (!snap.empty) setVideos(snap.docs.map(d => ({ id: d.id, ...d.data() })));
                }, (err) => console.warn("Firestore snapshot error (videos):", err))
            );
        } catch (e) {
            console.error("Firestore setup failed:", e);
        }

        return () => unsubs.forEach(u => typeof u === 'function' && u());
    }, []);

    return { personal, achievements, projects, videos };
}
