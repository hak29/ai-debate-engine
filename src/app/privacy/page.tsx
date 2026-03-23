import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-10">
        {/* Back link */}
        <Link
          href="/"
          className="text-sm text-[var(--color-text-muted)] hover:text-white"
        >
          ← Back to Debate Engine
        </Link>

        <div className="space-y-3">
          <h1 className="text-3xl font-bold">Privacy & Transparency</h1>
          <p className="text-[var(--color-text-secondary)]">
            How your data and API keys are handled in each mode.
          </p>
        </div>

        {/* Demo Mode */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <span className="rounded-full bg-amber-900/40 px-2 py-0.5 text-xs text-amber-400">DEMO</span>
            Demo Mode
          </h2>
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-secondary)] space-y-2">
            <p>When you use Demo Mode (no API keys added), your debate requests are processed using the host's API keys on their Vercel serverless functions.</p>
            <ul className="list-disc list-inside space-y-1 text-[var(--color-text-muted)]">
              <li>Debate topics and content pass through the host's server</li>
              <li>No debate content is logged or stored server-side</li>
              <li>However, the host technically has access to server logs</li>
              <li>Limited to 2 models and 2 rounds per debate</li>
              <li>Rate-limited to 3 debates per hour</li>
            </ul>
            <p className="text-xs italic text-[var(--color-text-muted)]">
              Suitable for trying out the tool. Not recommended for sensitive topics.
            </p>
          </div>
        </section>

        {/* BYOK Mode */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <span className="rounded-full bg-green-900/40 px-2 py-0.5 text-xs text-green-400">BYOK</span>
            Bring Your Own Keys
          </h2>
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-secondary)] space-y-2">
            <p>When you add your own API keys, they are stored in your browser's localStorage and sent with each request.</p>
            <ul className="list-disc list-inside space-y-1 text-[var(--color-text-muted)]">
              <li>API keys are stored only in your browser (never in any database)</li>
              <li>Keys are sent via HTTPS headers to the serverless function</li>
              <li>The server uses your keys to call AI providers, then discards them</li>
              <li>Keys are not logged, but they do transit through the host's server</li>
              <li>You pay your own API costs directly to each provider</li>
            </ul>
            <p className="text-xs italic text-[var(--color-text-muted)]">
              Good for regular use. Your keys transit the server in encrypted HTTPS but are not stored.
            </p>
          </div>
        </section>

        {/* Self-Hosted */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <span className="rounded-full bg-blue-900/40 px-2 py-0.5 text-xs text-blue-400">SELF-HOST</span>
            Deploy Your Own — Recommended
          </h2>
          <div className="rounded-lg border border-blue-900/30 bg-blue-950/10 p-4 text-sm text-[var(--color-text-secondary)] space-y-2">
            <p>Deploy your own instance on your Vercel account for complete privacy and control.</p>
            <ul className="list-disc list-inside space-y-1 text-[var(--color-text-muted)]">
              <li>Your API keys stay on your own Vercel deployment</li>
              <li>Debate content never touches anyone else's servers</li>
              <li>Full control over logging, access, and data retention</li>
              <li>No rate limits — use as much as your API budget allows</li>
            </ul>
            <Link
              href="/deploy"
              className="inline-block mt-2 text-sm text-blue-400 hover:text-blue-300 font-medium"
            >
              Deploy your own instance →
            </Link>
          </div>
        </section>

        {/* Data storage */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Data Storage</h2>
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-secondary)] space-y-2">
            <ul className="list-disc list-inside space-y-1 text-[var(--color-text-muted)]">
              <li>All debate history is stored in your browser's localStorage</li>
              <li>No server-side database is used</li>
              <li>Clearing your browser data removes all debate history</li>
              <li>Exported Markdown files are generated client-side</li>
            </ul>
          </div>
        </section>

        {/* Footer */}
        <div className="border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-text-muted)]">
          <p>
            Built by MMA Global's AI Leadership Think Tank (ALTT).
            Questions? Reach out on Slack.
          </p>
        </div>
      </div>
    </div>
  );
}
