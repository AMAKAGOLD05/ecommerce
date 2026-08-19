import { auth } from "@/lib/auth";
import { getUserById } from "@/lib/queries";
import { updateProfileAction } from "@/actions/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) return null;
  const user = await getUserById(session.user.id);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Profile & Settings</h1>
      <form
        action={async (formData) => {
          "use server";
          await updateProfileAction(formData);
        }} className="mt-6 max-w-lg space-y-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={user?.name} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={user?.phone} className="mt-1" />
        </div>
        <Button>Save changes</Button>
      </form>
    </div>
  );
}
