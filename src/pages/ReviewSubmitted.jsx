import { CheckCircle2, Star } from "lucide-react";
import Button from "../components/common/Button";

function ReviewSubmitted() {
  return (
    <main className="page-shell section-space text-center">
      <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-green-100 text-green-700">
        <CheckCircle2 className="h-12 w-12" />
      </div>
      <h1 className="mt-10 text-5xl font-black">Review Submitted</h1>
      <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-muted">
        Thank you for sharing your experience. Your verified review helps other Nepal-based musicians choose their next instrument with confidence.
      </p>
      <div className="mx-auto mt-10 inline-flex items-center gap-2 rounded-full bg-red-50 px-5 py-3 font-bold text-brand">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star className="h-5 w-5 fill-brand" key={index} />
        ))}
        Posted as a verified purchase
      </div>
      <div className="mt-12 flex flex-wrap justify-center gap-4">
        <Button to="/products/electric-guitars">Shop More Gear</Button>
        <Button to="/" variant="light">Back to Home</Button>
      </div>
    </main>
  );
}

export default ReviewSubmitted;
