import { connectDB } from "@/lib/mongodb";
import { Coupon } from "@/models/Coupon";
import { saveCouponAction, deleteCouponAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { format } from "date-fns";

export default async function AdminCoupons() {
  await connectDB();
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();

  return (
    <div>
      <h1 className="text-3xl font-semibold">Coupons</h1>
      <form
        action={async (formData) => {
          "use server";
          await saveCouponAction(formData);
        }} className="mt-6 grid max-w-xl gap-3 rounded-2xl border bg-white p-5">
        <Input name="code" placeholder="Coupon Code" required />
        <Input name="description" placeholder="Description" required />
        <select name="discountType" className="h-10 rounded-lg border px-2">
          <option value="percentage">percentage</option>
          <option value="fixed">fixed</option>
        </select>
        <Input name="discountValue" type="number" placeholder="Discount Value" required />
        <Input name="minimumPurchase" type="number" placeholder="Minimum Purchase" />
        <Input name="maximumDiscount" type="number" placeholder="Maximum Discount" />
        <Input name="usageLimit" type="number" placeholder="Usage Limit" required />
        <Input name="expiresAt" type="date" required />
        <label className="text-sm">
          <input type="checkbox" name="isActive" defaultChecked /> Active
        </label>
        <Button>Create coupon</Button>
      </form>
      <div className="mt-8 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Code</th>
              <th>Type</th>
              <th>Value</th>
              <th>Used</th>
              <th>Expires</th>
              <th>Active</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c._id.toString()} className="border-t">
                <td className="p-3">{c.code}</td>
                <td>{c.discountType}</td>
                <td>{c.discountValue}</td>
                <td>
                  {c.usedCount}/{c.usageLimit}
                </td>
                <td>{format(new Date(c.expiresAt), "MMM d, yyyy")}</td>
                <td>{c.isActive ? "Yes" : "No"}</td>
                <td className="p-3">
                  <ConfirmDialog
                    title="Delete coupon?"
                    description="Customers will no longer be able to use this code."
                    onConfirm={() => deleteCouponAction(c._id.toString())}
                    trigger={<button className="text-red-700 underline">Delete</button>}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
