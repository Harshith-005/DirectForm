export default function SettingsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-black tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">
          Manage your account settings
        </p>
      </div>

      <div className="max-w-xl">
        <div className="bg-white border border-[hsl(var(--border))] rounded-md p-5">
          <h2 className="text-sm font-medium text-black mb-1">
            Coming Soon
          </h2>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Account settings will be available in a future update.
          </p>
        </div>
      </div>
    </div>
  );
}