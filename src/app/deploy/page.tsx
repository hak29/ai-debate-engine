import Link from "next/link";

export default function DeployPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-12">
        {/* Back link */}
        <Link
          href="/"
          className="text-sm text-[var(--color-text-muted)] hover:text-white"
        >
          ← Back to Debate Engine
        </Link>

        {/* Hero */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Deploy Your Own</h1>
          <p className="text-[var(--color-text-secondary)] text-lg leading-relaxed">
            Run your own private instance of Debate Engine. Your keys, your server, your data — complete privacy.
          </p>
        </div>

        {/* Option 1: One-click Vercel */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Option 1: One-Click Vercel Deploy</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Deploy to your own Vercel account in under 2 minutes. You'll be prompted to add your API keys as environment variables.
          </p>
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6 space-y-4">
            <div className="space-y-3 text-sm text-[var(--color-text-secondary)]">
              <div className="flex gap-3">
                <span className="shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-claude)] text-xs font-bold text-white">1</span>
                <span>Click the deploy button below</span>
              </div>
              <div className="flex gap-3">
                <span className="shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-claude)] text-xs font-bold text-white">2</span>
                <span>Connect your GitHub account (Vercel will fork the repo)</span>
              </div>
              <div className="flex gap-3">
                <span className="shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-claude)] text-xs font-bold text-white">3</span>
                <span>Add your API keys when prompted (ANTHROPIC_API_KEY, OPENAI_API_KEY, etc.)</span>
              </div>
              <div className="flex gap-3">
                <span className="shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-claude)] text-xs font-bold text-white">4</span>
                <span>Click Deploy — your instance is live in ~60 seconds</span>
              </div>
            </div>
            <p className="text-xs text-[var(--color-text-muted)] italic">
              Deploy button will be available once the repository is public on GitHub.
            </p>
          </div>
        </section>

        {/* Option 2: Claude Code */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Option 2: Build with Claude Code</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Paste this prompt into Claude Code to build and deploy your own Debate Engine from scratch:
          </p>
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 relative group">
            <pre className="text-xs text-[var(--color-text-secondary)] whitespace-pre-wrap leading-relaxed">{`Build me a "Debate Engine" — a Next.js web app where multiple AI models (Claude, ChatGPT, Gemini, Perplexity) have structured debates on any topic.

Requirements:
- Next.js 16 + Tailwind CSS + dark theme
- Vercel AI SDK with @ai-sdk/anthropic, @ai-sdk/openai, @ai-sdk/google, @ai-sdk/perplexity
- Users pick 2-4 models, assign roles (preset pairs like Generator/Reviewer, Advocate/Critic, or custom roles)
- Server-side SSE streaming — models take turns responding across configurable rounds
- Optional moderator synthesis at the end
- Debate history saved in localStorage, export to Markdown
- API keys stored in .env.local (ANTHROPIC_API_KEY, OPENAI_API_KEY, GOOGLE_GENERATIVE_AI_API_KEY, PERPLEXITY_API_KEY)
- Deploy to Vercel when done`}</pre>
          </div>
        </section>

        {/* API Keys guide */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Getting API Keys</h2>
          <div className="space-y-3">
            {[
              { name: "Anthropic (Claude)", url: "https://console.anthropic.com/settings/keys", color: "#D97706" },
              { name: "OpenAI (ChatGPT)", url: "https://platform.openai.com/api-keys", color: "#10B981" },
              { name: "Google AI (Gemini)", url: "https://aistudio.google.com/apikey", color: "#3B82F6" },
              { name: "Perplexity", url: "https://docs.perplexity.ai/guides/getting-started", color: "#8B5CF6" },
            ].map((provider) => (
              <a
                key={provider.name}
                href={provider.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm hover:bg-[var(--color-surface-hover)] transition-colors"
              >
                <span
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: provider.color }}
                />
                <span className="text-white font-medium">{provider.name}</span>
                <span className="ml-auto text-[var(--color-text-muted)]">→</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
