import { getSnippetsByUser } from "@/db/snippet";
import { getCurrentUser } from "@/lib/auth";
import { getLanguageColor } from "@/lib/languages";
import {
	ArrowRight,
	Code2,
	Compass,
	FilePlus2,
	Globe,
	Lock,
	Search,
	Share2,
	Sparkles,
	Star,
} from "lucide-react";
import Link from "next/link";

const guestFeatures = [
	{
		icon: Lock,
		title: "Private by default",
		description: "Save work-in-progress snippets without exposing them publicly.",
	},
	{
		icon: Search,
		title: "Full-text search",
		description: "Find code by title, description, language, or implementation.",
	},
	{
		icon: Share2,
		title: "Share clean links",
		description: "Publish snippets with readable URLs and syntax highlighting.",
	},
];

const previewCode = `export function formatUsername(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/\\s+/g, "-");
}`;

export default async function Home() {
	const user = await getCurrentUser();
	const rows = user ? await getSnippetsByUser(user.id) : [];
	const snippets = rows.map((row) => row.snippet);
	const recentSnippets = snippets.slice(0, 4);
	const publicCount = snippets.filter((s) => s.visibility === "public").length;
	const privateCount = snippets.length - publicCount;
	const totalStars = snippets.reduce((sum, snippet) => sum + snippet.starCount, 0);
	const topLanguage = snippets.length
		? Object.entries(
				snippets.reduce<Record<string, number>>((acc, snippet) => {
					acc[snippet.language] = (acc[snippet.language] ?? 0) + 1;
					return acc;
				}, {}),
			).sort((a, b) => b[1] - a[1])[0]?.[0]
		: null;

	if (user) {
		return (
			<main className="min-h-screen bg-base text-tx-1" id="main-content">
				<section className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-6 py-8 lg:px-8">
					<header className="flex items-center justify-between gap-4">
						<Link
							href="/dashboard"
							aria-label="snip.dev dashboard"
							className="flex items-baseline gap-0.5"
						>
							<span className="font-display text-xl font-bold text-tx-1">
								snip
							</span>
							<span className="font-mono text-xs text-green">.dev</span>
						</Link>

						<nav className="flex items-center gap-2" aria-label="Home actions">
							<Link
								href="/explore"
								className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 font-mono text-[10px] uppercase tracking-widest text-tx-3 transition-colors hover:bg-raised hover:text-tx-1"
							>
								<Compass size={12} aria-hidden="true" />
								Explore
							</Link>
							<Link
								href="/dashboard"
								className="inline-flex h-9 items-center gap-1.5 rounded-md border border-bd-2 bg-raised px-3 font-mono text-[10px] uppercase tracking-widest text-tx-2 transition-colors hover:border-bd-3 hover:text-tx-1"
							>
								<Code2 size={12} aria-hidden="true" />
								Dashboard
							</Link>
						</nav>
					</header>

					<div className="grid flex-1 items-center gap-10 lg:grid-cols-[1fr_0.9fr]">
						<div className="max-w-2xl animate-fade-up">
							<p className="font-mono text-[10px] uppercase tracking-[0.16em] text-green">
								Welcome back, {user.username}
							</p>

							<h1 className="mt-5 max-w-3xl font-display text-5xl font-bold leading-[1.02] text-tx-1 sm:text-6xl">
								Your snippet library is ready.
							</h1>

							<p className="mt-5 max-w-xl font-mono text-sm leading-7 text-tx-2">
								You have {snippets.length} saved snippet
								{snippets.length === 1 ? "" : "s"}
								{topLanguage ? `, mostly in ${topLanguage}` : ""}. Jump back
								in, publish something useful, or search the public library.
							</p>

							<div className="mt-8 flex flex-col gap-3 sm:flex-row">
								<Link
									href="/snippets/new"
									className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-green px-5 font-mono text-[11px] font-semibold uppercase tracking-widest text-void transition-colors hover:bg-green-2"
								>
									<FilePlus2 size={14} aria-hidden="true" />
									New snippet
								</Link>

								<Link
									href="/dashboard"
									className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-bd-2 bg-raised px-5 font-mono text-[11px] uppercase tracking-widest text-tx-1 transition-colors hover:border-bd-3 hover:bg-elevated"
								>
									Open dashboard
									<ArrowRight size={14} aria-hidden="true" />
								</Link>
							</div>

							<div className="mt-10 grid max-w-xl grid-cols-3 overflow-hidden rounded-lg border border-bd-1 bg-bd-1">
								{[
									{ label: "Total", value: snippets.length, icon: Code2 },
									{ label: "Public", value: publicCount, icon: Globe },
									{ label: "Stars", value: totalStars, icon: Star },
								].map(({ label, value, icon: Icon }) => (
									<div
										key={label}
										className="flex flex-col items-center justify-center gap-1 bg-raised px-4 py-4"
									>
										<Icon size={14} className="text-green" aria-hidden="true" />
										<span className="font-display text-2xl font-bold text-tx-1">
											{value}
										</span>
										<span className="font-mono text-[9px] uppercase tracking-widest text-tx-4">
											{label}
										</span>
									</div>
								))}
							</div>
						</div>

						<section
							className="animate-fade-up rounded-lg border border-bd-1 bg-raised"
							aria-label="Recent snippets"
						>
							<div className="flex items-center justify-between border-b border-bd-1 px-4 py-3">
								<div>
									<h2 className="font-mono text-xs font-medium text-tx-1">
										Recent snippets
									</h2>
									<p className="mt-0.5 font-mono text-[10px] text-tx-4">
										{publicCount} public, {privateCount} private
									</p>
								</div>
								<Link
									href="/dashboard"
									className="font-mono text-[10px] uppercase tracking-widest text-green hover:text-green-2"
								>
									View all
								</Link>
							</div>

							{recentSnippets.length > 0 ? (
								<ul className="divide-y divide-bd-1" role="list">
									{recentSnippets.map((snippet) => {
										const color = getLanguageColor(snippet.language);
										return (
											<li key={snippet.id}>
												<Link
													href={
														snippet.visibility === "public"
															? `/${user.username}/${snippet.slug}`
															: `/snippets/${snippet.id}/edit`
													}
													className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-elevated"
												>
													<span
														className="size-2 shrink-0 rounded-full"
														style={{ background: color }}
														aria-hidden="true"
													/>
													<span className="min-w-0 flex-1">
														<span className="block truncate font-mono text-sm text-tx-1">
															{snippet.title}
														</span>
														<span className="mt-1 flex items-center gap-2 font-mono text-[10px] text-tx-4">
															{snippet.language}
															<span aria-hidden="true">·</span>
															{snippet.visibility}
														</span>
													</span>
													{snippet.starCount > 0 && (
														<span className="flex items-center gap-1 font-mono text-[10px] text-yellow">
															<Star
																size={10}
																className="fill-yellow"
																aria-hidden="true"
															/>
															{snippet.starCount}
														</span>
													)}
												</Link>
											</li>
										);
									})}
								</ul>
							) : (
								<div className="px-4 py-14 text-center">
									<Code2
										size={24}
										className="mx-auto text-tx-4"
										aria-hidden="true"
									/>
									<p className="mt-3 font-mono text-sm text-tx-2">
										No snippets yet
									</p>
									<Link
										href="/snippets/new"
										className="mt-4 inline-flex h-9 items-center justify-center rounded-md bg-green px-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-void hover:bg-green-2"
									>
										Create your first
									</Link>
								</div>
							)}
						</section>
					</div>
				</section>
			</main>
		);
	}

	return (
		<main className="min-h-screen bg-base text-tx-1" id="main-content">
			<section className="mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-[1fr_0.9fr] lg:px-8">
				<div className="max-w-2xl animate-fade-up">
					<Link
						href="/explore"
						className="inline-flex items-center gap-2 rounded-full border border-bd-2 bg-raised px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-tx-3 transition-colors hover:border-bd-3 hover:text-tx-1"
					>
						<Code2 size={13} aria-hidden="true" />
						snip.dev
					</Link>

					<div className="mt-8 space-y-5">
						<p className="font-mono text-[10px] uppercase tracking-[0.16em] text-green">
							Your code library
						</p>

						<h1 className="max-w-3xl font-display text-5xl font-bold leading-[1.02] text-tx-1 sm:text-6xl lg:text-7xl">
							Save code snippets you will actually find again.
						</h1>

						<p className="max-w-xl font-mono text-sm leading-7 text-tx-2 sm:text-base">
							Keep useful code organized, private by default, and ready to
							share when it becomes helpful for someone else.
						</p>
					</div>

					<div className="mt-8 flex flex-col gap-3 sm:flex-row">
						<Link
							href="/register"
							className="inline-flex h-11 items-center justify-center rounded-md bg-green px-5 font-mono text-[11px] font-semibold uppercase tracking-widest text-void transition-colors hover:bg-green-2"
						>
							Create account
						</Link>

						<Link
							href="/explore"
							className="inline-flex h-11 items-center justify-center rounded-md border border-bd-2 bg-raised px-5 font-mono text-[11px] uppercase tracking-widest text-tx-1 transition-colors hover:border-bd-3 hover:bg-elevated"
						>
							Explore snippets
						</Link>
					</div>

					<div className="mt-10 grid gap-4 sm:grid-cols-3">
						{guestFeatures.map(({ icon: Icon, title, description }) => (
							<div key={title} className="space-y-2">
								<div className="flex size-9 items-center justify-center rounded-md border border-bd-2 bg-raised">
									<Icon size={16} className="text-green" aria-hidden="true" />
								</div>
								<h2 className="text-sm font-semibold text-tx-1">{title}</h2>
								<p className="font-mono text-xs leading-6 text-tx-3">
									{description}
								</p>
							</div>
						))}
					</div>
				</div>

				<div className="animate-fade-up overflow-hidden rounded-lg border border-bd-1 bg-void shadow-2xl shadow-black/20">
					<div className="flex items-center justify-between border-b border-bd-1 bg-raised px-4 py-3">
						<div className="flex items-center gap-1.5" aria-hidden="true">
							<span className="size-3 rounded-full bg-red opacity-80" />
							<span className="size-3 rounded-full bg-orange opacity-80" />
							<span className="size-3 rounded-full bg-green opacity-80" />
						</div>
						<span className="font-mono text-[10px] text-tx-4">
							format-username.ts
						</span>
						<Sparkles size={14} className="text-green" aria-hidden="true" />
					</div>

					<pre className="overflow-x-auto p-5 font-mono text-sm leading-7 text-tx-1">
						<code>{previewCode}</code>
					</pre>

					<div className="flex items-center justify-between border-t border-bd-1 bg-raised px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-tx-4">
						<span>typescript</span>
						<span>private</span>
					</div>
				</div>
			</section>
		</main>
	);
}
