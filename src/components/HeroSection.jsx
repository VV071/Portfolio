import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import './HeroSection.css';

export default function HeroSection({ personal }) {
    const { name, title, bio, photo } = personal;

    return (
        <section className="hero-section">
            <div className="hero-content">

                {/* Glass card — text only */}
                <motion.div
                    className="hero-card glass-card"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                >
                    <motion.h1
                        className="hero-name"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.5 }}
                    >
                        {name}
                    </motion.h1>

                    <motion.p
                        className="hero-title"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.7 }}
                    >
                        {title}
                    </motion.p>

                    <motion.p
                        className="hero-bio"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.9 }}
                    >
                        {bio}
                    </motion.p>
                </motion.div>

                {/* Photo column */}
                <motion.div
                    className="hero-globe-col"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                >
                    <div className="hero-photo-ring">
                        {photo ? (
                            <img src={photo} alt={name} className="hero-photo-img" />
                        ) : (
                            <div className="hero-photo-placeholder">
                                <span>{name ? name[0] : 'V'}</span>
                            </div>
                        )}
                    </div>
                </motion.div>

            </div>

            <motion.div
                className="scroll-indicator"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 1.5 }}
            >
                <ArrowDown className="scroll-arrow" />
                <span>Scroll to explore</span>
            </motion.div>
        </section>
    );
}
