import { motion, useReducedMotion } from "framer-motion";

export default function WrappedSlide({
  children,
  background,
  color,
  direction = 1,
}) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.section
      className="wrapped-slide"
      style={{ background, color }}
      initial={{
        opacity: 0,
        x: reducedMotion ? 0 : direction * 35,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      exit={{
        opacity: 0,
        x: reducedMotion ? 0 : direction * -35,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.3,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.section>
  );
}