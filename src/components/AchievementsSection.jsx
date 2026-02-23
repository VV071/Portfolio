import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import './AchievementsSection.css';

export default function AchievementsSection({ achievements }) {
    return (
        <section className="achievements-section">
            <motion.h2
                className="section-title"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Achievements
            </motion.h2>

            <div className="achievements-grid">
                {achievements.map((achievement, index) => {
                    const IconComponent = Icons[achievement.icon] || Icons.Award;

                    return (
                        <motion.div
                            key={achievement.id}
                            className="achievement-card glass-card"
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            whileHover={{ y: -10, scale: 1.02 }}
                        >
                            <div className="achievement-icon">
                                <IconComponent size={32} />
                            </div>
                            <h3>{achievement.title}</h3>
                            <p>{achievement.description}</p>
                            <span className="achievement-date">{achievement.date}</span>
                        </motion.div>
                    );
                })}
            </div>
        </section>
    );
}
