import { connectDB } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { moderateReviewAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { format } from "date-fns";

export default async function AdminReviews() {
  await connectDB();
  const reviews = await Review.find()
    .populate("user", "name")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div>
      <h1 className="text-3xl font-semibold">Reviews</h1>
      <div className="mt-6 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Customer</th>
              <th>Product</th>
              <th>Rating</th>
              <th>Review</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((r) => {
              const user = r.user as { name?: string };
              const product = r.product as { name?: string };
              return (
                <tr key={r._id.toString()} className="border-t">
                  <td className="p-3">{user?.name}</td>
                  <td>{product?.name}</td>
                  <td>{r.rating}</td>
                  <td className="max-w-xs truncate">{r.comment}</td>
                  <td>{r.status}</td>
                  <td>{format(new Date(r.createdAt), "MMM d")}</td>
                  <td className="space-x-2 p-3">
                    <form
                      action={async () => {
                        "use server";
                        await moderateReviewAction(r._id.toString(), "approved");
                      }}
                      className="inline"
                    >
                      <Button size="sm" variant="outline">
                        Approve
                      </Button>
                    </form>
                    <form
                      action={async () => {
                        "use server";
                        await moderateReviewAction(r._id.toString(), "rejected");
                      }}
                      className="inline"
                    >
                      <Button size="sm" variant="ghost">
                        Reject
                      </Button>
                    </form>
                    <ConfirmDialog
                      title="Delete review?"
                      description="This review will be permanently removed."
                      onConfirm={() => moderateReviewAction(r._id.toString(), "delete")}
                      trigger={<button className="text-red-700 underline">Delete</button>}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
