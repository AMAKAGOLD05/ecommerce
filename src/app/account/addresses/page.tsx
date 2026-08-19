import { auth } from "@/lib/auth";
import { getUserById } from "@/lib/queries";
import { addAddressAction, deleteAddressAction } from "@/actions/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default async function AddressesPage() {
  const session = await auth();
  if (!session?.user) return null;
  const user = await getUserById(session.user.id);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Addresses</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {user?.addresses.map((a) => (
          <div key={a._id?.toString()} className="rounded-2xl border bg-card p-4 text-sm">
            <p className="font-medium">
              {a.firstName} {a.lastName}
            </p>
            <p className="text-muted-foreground">
              {a.address}, {a.city}, {a.state} {a.postalCode}
            </p>
            <ConfirmDialog
              title="Delete address?"
              description="This address will be removed from your account."
              confirmLabel="Delete"
              onConfirm={() => deleteAddressAction(a._id!.toString())}
              trigger={
                <Button variant="ghost" size="sm" className="mt-3">
                  Remove
                </Button>
              }
            />
          </div>
        ))}
      </div>
      <form
        action={async (formData) => {
          "use server";
          await addAddressAction(formData);
        }} className="mt-10 max-w-xl space-y-3 rounded-2xl border bg-card p-5">
        <h2 className="font-semibold">Add address</h2>
        {["firstName", "lastName", "address", "city", "state", "country", "postalCode", "phone"].map((name) => (
          <div key={name}>
            <Label htmlFor={name} className="capitalize">
              {name}
            </Label>
            <Input id={name} name={name} required={name !== "phone"} className="mt-1" />
          </div>
        ))}
        <Button>Save address</Button>
      </form>
    </div>
  );
}
