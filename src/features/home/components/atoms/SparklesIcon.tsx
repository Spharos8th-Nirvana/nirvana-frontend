import styles from "./SparklesIcon.module.css";

/** 링크·버튼 안에 바로 넣으면, 그 링크에 마우스를 올릴 때 반짝여요. */
export function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className ? `${styles.icon} ${className}` : styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        className={styles.star}
        d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"
      />
      <path className={styles.plus} d="M20 2v4M22 4h-4" />
      <circle className={styles.dot} cx="4" cy="20" r="2" />
    </svg>
  );
}
