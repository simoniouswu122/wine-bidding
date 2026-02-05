"use client";
import styles from "./RatingStars.module.css";

interface RatingStarsProps {
  rating: number;
  editable?: boolean;
  onRate?: (rating: number) => void;
}

export function RatingStars({ rating, editable, onRate }: RatingStarsProps) {
  return (
    <div className={styles.stars}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`${styles.star} ${star <= rating ? styles.filled : ""}`}
          onClick={editable ? () => onRate?.(star) : undefined}
          style={editable ? { cursor: "pointer" } : undefined}
        >
          ★
        </span>
      ))}
    </div>
  );
}
