import { Star } from "lucide-react";

function RatingStars({ rating = 5, reviews, className = "" }) {
  return (
    <div className={`flex items-center gap-2 text-sm ${className}`}>
      <div className="flex text-brand" aria-label={`${rating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star className={`h-4 w-4 ${index < Math.round(rating) ? "fill-current" : ""}`} key={index} aria-hidden="true" />
        ))}
      </div>
      {reviews ? <span className="text-muted">({reviews} Reviews)</span> : null}
    </div>
  );
}

export default RatingStars;
