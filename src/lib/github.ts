export type Repo = {
  id: number; name: string; html_url: string; description: string | null;
  language: string | null; stargazers_count: number; fork: boolean; pushed_at: string;
};

/** Newest public repositories, cached for an hour. Returns null when GitHub can't be reached. */
export async function getRepos(username: string): Promise<Repo[] | null> {
  if (!username) return null;
  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=30`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok) return null;
    return ((await res.json()) as Repo[]).filter((r) => !r.fork).slice(0, 6);
  } catch {
    return null;
  }
}
