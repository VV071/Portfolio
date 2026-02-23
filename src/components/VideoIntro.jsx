import { useRef, useEffect, useState, useCallback } from 'react';
import './VideoIntro.css';

/**
 * VideoIntro
 * – Plays the personal beach video for 7 seconds
 * – Opens cinematic letterbox bars after 0.3 s
 * – Fades in name / tagline text after 0.8 s
 * – At 6 s starts a 1 s fade-to-black, then calls onComplete
 * – Skip button appears after 1.5 s
 */
export default function VideoIntro({ onComplete, name = 'Vishnu', role = 'Developer · Creator' }) {
    const videoRef = useRef(null);
    const wrapperRef = useRef(null);
    const [showSkip, setShowSkip] = useState(false);
    const timerRefs = useRef([]);

    const finish = useCallback(() => {
        // Clear all pending timers
        timerRefs.current.forEach(clearTimeout);
        const el = wrapperRef.current;
        if (!el) { onComplete(); return; }
        el.classList.add('fading-out');
        setTimeout(onComplete, 1050);
    }, [onComplete]);

    useEffect(() => {
        const add = (fn, ms) => {
            const id = setTimeout(fn, ms);
            timerRefs.current.push(id);
            return id;
        };

        const el = wrapperRef.current;
        const vid = videoRef.current;

        // Autoplay muted
        if (vid) {
            vid.muted = true;
            vid.play().catch(() => { });
        }

        // Open letterbox bars
        add(() => el?.classList.add('bars-open'), 300);

        // Reveal text
        add(() => el?.classList.add('text-visible'), 800);

        // Show skip button
        add(() => setShowSkip(true), 1500);

        // Start fade-out at 6 s → onComplete at 7 s
        add(() => finish(), 6000);

        return () => timerRefs.current.forEach(clearTimeout);
    }, [finish]);

    return (
        <div ref={wrapperRef} className="video-intro-wrapper">
            {/* Raw video */}
            <video
                ref={videoRef}
                className="intro-video"
                src="/intro-video.mp4"
                playsInline
                muted
                preload="auto"
            />

            {/* Dark overlay + vignette */}
            <div className="intro-overlay" />

            {/* Letterbox bars */}
            <div className="letterbox-top" />
            <div className="letterbox-bottom" />

            {/* Centred text */}
            <div className="intro-text-layer">
                <p className="intro-tagline">Portfolio</p>
                <h1 className="intro-name">{name}</h1>
                <div className="intro-divider" />
                <p className="intro-role">{role}</p>
            </div>

            {/* Black fade-out layer */}
            <div className="intro-fadeout" />

            {/* Skip */}
            <button
                className={`intro-skip${showSkip ? ' visible' : ''}`}
                onClick={finish}
            >
                Skip
            </button>
        </div>
    );
}
