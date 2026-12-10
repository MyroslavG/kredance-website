import { Star } from "lucide-react";

export function TestimonialRating({
  rating,
  size,
  className,
}: {
  rating: number;
  size: number;
  className: string;
}) {
  return (
    <div className={className} role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: rating }, (_, index) => (
        <Star key={index} aria-hidden="true" size={size} fill="currentColor" />
      ))}
    </div>
  );
}
