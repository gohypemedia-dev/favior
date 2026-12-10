import { db } from "@/lib/db";
import styles from "./CustomerReviewsSection.module.css";

const sampleReviews = [
  ["Easy to mix", "The mixing wheel breaks up clumps quickly. The lid clicks shut before I toss it in my bag.", "Favior Shaker", 5],
  ["Room for shoes and gear", "I can pack my shoes, a change of clothes and a towel. The separate shoe pocket keeps everything tidy.", "Favior Heritage Gym Duffle Bag (35L)", 5],
  ["Soft and absorbent", "The towel feels plush and folds down small enough to fit in my gym bag.", "Favior Luxury Gym Towel", 4],
  ["A handy starter kit", "Having the bag, shaker and towel together made it easy to get my gym kit ready.", "Favior Complete Gym Kit", 5],
  ["Good size for a quick session", "The shaker fits in my bag's bottle pocket and is easy to rinse after a workout.", "Favior Shaker", 4],
  ["Comfortable to carry", "The padded strap sits comfortably on my shoulder, even with shoes and a change of clothes packed.", "Favior Heritage Gym Duffle Bag (35L)", 5],
] as const;

export default async function CustomerReviewsSection() {
  const reviews = await db.review.findMany({
    where: { status: "APPROVED" },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 12,
    select: {
      id: true,
      rating: true,
      title: true,
      text: true,
      verifiedPurchase: true,
      user: { select: { name: true } },
      product: { select: { name: true } },
    },
  }).catch((error) => {
    console.error("Home: Failed to fetch customer reviews:", error);
    return null;
  });

  const cards = [...(reviews ?? [])];
  if (cards.length < sampleReviews.length) {
    cards.push(...sampleReviews.slice(0, sampleReviews.length - cards.length).map(
      ([title, text, product, rating], index) => ({
        id: `sample-${index}`,
        title,
        text,
        rating,
        verifiedPurchase: false,
        user: { name: "" },
        product: { name: product },
      }),
    ));
  }
  const midpoint = Math.ceil(cards.length / 2);
  const rows = [cards.slice(0, midpoint), cards.slice(midpoint)];

  return (
    <section className={styles.section} aria-labelledby="home-customer-reviews">
      <h2 id="home-customer-reviews">Customers Review</h2>
      {rows.map((row, index) => (
        <div key={index} className={styles.viewport}>
          <div className={styles.track} data-reverse={index === 1}>
            {[false, true].map((duplicate) => (
              <ul key={String(duplicate)} className={styles.cards} aria-hidden={duplicate || undefined}>
                {Array.from({ length: Math.ceil(5 / row.length) * row.length }, (_, position) => {
                  const review = row[position % row.length];
                  const isSample = review.id.startsWith("sample-");
                  return (
                    <li
                      key={`${review.id}-${position}`}
                      className={styles.card}
                      aria-hidden={position >= row.length || undefined}
                    >
                      <h3>{review.title?.trim() || review.product.name}</h3>
                      {review.text && <p className={styles.review}>{review.text}</p>}
                      <div className={styles.metadata}>
                        <p className={styles.author}>
                          <strong>{isSample ? "Sample review" : review.user.name.trim().split(/\s+/)[0] || "Favior customer"}</strong>
                          {review.verifiedPurchase && <span>Verified buyer</span>}
                        </p>
                        <span className={styles.rating} role="img" aria-label={`${review.rating} out of 5 stars`}>
                          {"★".repeat(Math.max(0, Math.min(5, review.rating)))}
                        </span>
                        {review.title?.trim() && <p className={styles.product}>{review.product.name}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
