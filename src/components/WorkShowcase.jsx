import VideoReveal from './VideoReveal';
import { motion } from 'framer-motion';
import './WorkShowcase.css';

export default function WorkShowcase({ videos, showreel }) {
    // Sort videos by order
    const sortedVideos = [...videos].sort((a, b) => a.order - b.order);

    return (
        <section className="work-showcase-section">
            <div className="showcase-header">
                <motion.h2
                    className="section-title"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                >
                    My Work in Action
                </motion.h2>
                <motion.p
                    className="section-subtitle"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    viewport={{ once: true }}
                >
                    Scroll through to see my projects come to life
                </motion.p>
            </div>

            <div className="videos-container">
                {showreel && (
                    <div id="main-showreel" style={{ scrollMarginTop: '100px' }}>
                        <VideoReveal
                            video={{
                                id: 'showreel',
                                title: 'Main Showreel',
                                description: 'A cinematic overview of my best work and creative journey.',
                                videoUrl: showreel,
                                thumbnail: '' // Let the video load
                            }}
                            index={-1}
                        />
                    </div>
                )}
                {sortedVideos.map((video, index) => (
                    <VideoReveal key={video.id} video={video} index={index} />
                ))}
            </div>
        </section>
    );
}
