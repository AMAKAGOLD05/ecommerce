export default function AdminSettings() {
  return (
    <div>
      <h1 className="text-3xl font-semibold">Settings</h1>
      <p className="mt-4 max-w-xl text-sm text-muted-foreground">
        Store name: ShopHub. Currency: USD. Payments: mock in development, Stripe-ready.
        Change demo passwords before production. Configure MONGODB_URI and AUTH_SECRET in
        environment variables.
      </p>
    </div>
  );
}
