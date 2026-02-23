import { useRef, useEffect, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { Play, Pause } from 'lucide-react';
import './VideoReveal.css';

export default function VideoReveal({ video, index }) {
    const { title, description, videoUrl, thumbnail } = video;
    const containerRef = useRef(null);
    const videoRef = useRef(null);
    const isInView = useInView(containerRef, {
        margin: '-100px',
        once: false
    });

    const [isPlaying, setIsPlaying] = useState(false);
    const [showControls, setShowControls] = useState(false);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start end', 'end start']
    });

    const y = useTransform(scrollYProgress, [0, 1], [100, -100]);
    const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

    useEffect(() => {
        if (isInView && videoRef.current) {
            // Auto-play when in view
            videoRef.current.play().catch(() => {
                // Auto-play prevented, show controls
                setShowControls(true);
            });
            setIsPlaying(true);
        } else if (!isInView && videoRef.current) {
            videoRef.current.pause();
            setIsPlaying(false);
        }
    }, [isInView]);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    return (
        <motion.div
            ref={containerRef}
            className="video-reveal-container"
            style={{
                opacity,
                y: index % 2 === 0 ? y : undefined
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            viewport={{ once: false, margin: '-100px' }}
        >
            <div className={`video-content ${index % 2 === 0 ? 'left' : 'right'}`}>
                <div className="video-wrapper glass-card">
                    <video
                        ref={videoRef}
                        src={videoUrl}
                        className="showcase-video"
                        loop
                        muted
                        playsInline
                        poster={thumbnail}
                    >
                        Your browser does not support the video tag.
                    </video>

                    {showControls && (
                        <button className="play-button" onClick={togglePlay}>
                            {isPlaying ? <Pause size={32} /> : <Play size={32} />}
                        </button>
                    )}

                    <div className="video-overlay">
                        <motion.div
                            className="video-info"
                            initial={{ opacity: 0, y: 20 }}
                            whileHover={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <h3>{title}</h3>
                            <p>{description}</p>
                        </motion.div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
