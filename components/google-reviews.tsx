import { ArrowUpRight, MapPin, Star } from "lucide-react";

export const branches = [
  { slug: "chennai", state: "Tamil Nadu", city: "Chennai", address: "Prince Info City I, Perungudi", rating: 5, id: "ChIJ6T_krqhdUjoREWgGX_p5wRw", url: "https://share.google/dr5zm4AbacREOfRvX" },
  { slug: "bangalore", state: "Karnataka", city: "Bengaluru", address: "Kiran Arcade, HSR Layout", rating: 4.6, id: "ChIJga664hsVrjsRp8pReKLbphs", url: "https://share.google/PznHRkuitrH7ZtkAQ" },
  { slug: "coimbatore", state: "Tamil Nadu", city: "Coimbatore", address: "Opposite Coimbatore Golf Club", rating: 4.9, id: "ChIJUcSoM0xbqDsRcTIHjUCiDSM", url: "https://share.google/1grI0NH63vLLIRGoP" },
];

type Review = {
  rating: number;
  text?: { text: string };
  authorAttribution?: { displayName: string; uri: string };
  googleMapsUri?: string;
};

async function getDetails(id: string) {
  const key = process.env.PROPFINDER_PLACES_API_KEY;
  if (!key) return;
  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${id}?languageCode=en`,
      {
        headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,reviews" },
        cache: "no-store",
        signal: AbortSignal.timeout(3500),
      },
    );
    if (!response.ok) return;
    const data: { rating?: number; reviews?: Review[] } = await response.json();
    const review = data.reviews?.find(r =>
      r.rating === 5 && r.text?.text.trim() && r.authorAttribution?.displayName
    );
    return { rating: data.rating, review };
  } catch {
    return;
  }
}

async function BranchReview({ branch }: { branch: typeof branches[number] }) {
  const details = await getDetails(branch.id);
  const rating = details?.rating ?? branch.rating;
  const review = details?.review;
  return (
    <article>
      <h3>{branch.city}<MapPin size={20} aria-hidden /></h3>
      <p>{branch.address}</p>
      <div className="branch-score" aria-label={`${rating} out of 5 on Google Maps`}>
        <strong>{rating.toFixed(1)}</strong>
        <div>
          <span aria-hidden="true">
            {[0,1,2,3,4].map(n => (
              <i key={n}>
                <Star size={18} fill="currentColor" strokeWidth={0}/>
                <Star size={18} fill="currentColor" strokeWidth={0}
                  style={{clipPath:`inset(0 ${Math.max(0, Math.min(100, (1-rating+n)*100))}% 0 0)`}}/>
              </i>
            ))}
          </span>
          Google Maps
        </div>
      </div>
      {!details?.rating && <small>Rating checked 19 Dec 2026</small>}
      {review && (
        <figure>
          <blockquote>{review.text?.text}</blockquote>
          <figcaption>
            <a href={review.authorAttribution?.uri} target="_blank" rel="noopener noreferrer">
              {review.authorAttribution?.displayName}
            </a>
            {" · "}<a href={review.googleMapsUri ?? branch.url} target="_blank" rel="noopener noreferrer">5-star Google review</a>
          </figcaption>
        </figure>
      )}
      <a href={branch.url} target="_blank" rel="noopener noreferrer" aria-label={`Read PropFinder ${branch.city} reviews on Google`}>
        Read Google reviews <ArrowUpRight size={18}/>
      </a>
    </article>
  );
}

export function GoogleReviews() {
  return (
    <section className="branch-reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="shell section">
        <h2 id="reviews-title">PropFinder on Google</h2>
        <div className="review-grid">
          {branches.map(branch => <BranchReview key={branch.id} branch={branch}/>)}
        </div>
      </div>
    </section>
  );
}