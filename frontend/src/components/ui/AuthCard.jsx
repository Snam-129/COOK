import Card from "./Card";

function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-9rem)] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md animate-pop p-8">
        <div className="mb-6">
          <h1 className="text-4xl font-semibold tracking-tight text-ink">
            {title}
            <span className="text-brick">.</span>
          </h1>
          <p className="mt-2 font-light text-ink/75">{subtitle}</p>
        </div>

        {children}

        {footer && <p className="mt-6 text-sm text-ink/75">{footer}</p>}
      </Card>
    </div>
  );
}

export default AuthCard;
