import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppScreen } from '../types/game';

interface ScreenTransitionWrapperProps {
  screenKey: AppScreen;
  children: React.ReactNode;
}

export const ScreenTransitionWrapper: React.FC<ScreenTransitionWrapperProps> = ({
  screenKey,
  children,
}) => {
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        <motion.div
          key={screenKey}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed inset-0 pointer-events-none ${
            screenKey === 'PLAYING' ? 'z-10' : 'z-20'
          }`}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
};
