import type { EventConfig } from '../types/event';
import { exportConfigAsTs } from './configExport';

export interface GithubPublishTarget {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}

export interface GithubPublishResult {
  commitSha: string;
  commitUrl: string;
  uploadedFiles: number;
  publishedConfig: EventConfig;
}

const TARGET_STORAGE_KEY = 'invitation_studio_github_target_v1';

export function loadSavedGithubTarget(): GithubPublishTarget {
  const defaults: GithubPublishTarget = {
    owner: 'kanee98',
    repo: 'WeddingInvitation',
    branch: 'main',
    token: '',
  };
  try {
    const raw = window.localStorage.getItem(TARGET_STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Partial<GithubPublishTarget>) };
  } catch {
    return defaults;
  }
}

export function saveGithubTarget(target: GithubPublishTarget): void {
  try {
    window.localStorage.setItem(TARGET_STORAGE_KEY, JSON.stringify(target));
  } catch {
    // Ignore storage errors
  }
}

function extensionFromMime(mime: string): string {
  const clean = mime.toLowerCase();
  if (clean.includes('png')) return 'png';
  if (clean.includes('webp')) return 'webp';
  if (clean.includes('svg')) return 'svg';
  if (clean.includes('gif')) return 'gif';
  if (clean.includes('mpeg') || clean.includes('mp3')) return 'mp3';
  if (clean.includes('mp4') || clean.includes('m4a')) return 'm4a';
  if (clean.includes('ogg')) return 'ogg';
  if (clean.includes('wav')) return 'wav';
  return 'jpg';
}

function parseDataUrl(dataUrl: string): { mime: string; base64: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mime: match[1], base64: match[2] };
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function ghRequest<T>(
  path: string,
  token: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token.trim()}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  if (!res.ok) {
    let message = `GitHub API error (${res.status})`;
    try {
      const json = (await res.json()) as { message?: string };
      if (json.message) message = json.message;
    } catch {
      // Ignore parse error
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

/**
 * Atomically publishes `src/config/event.ts` (plus any uploaded photos/audio data URLs
 * into `public/images/` and `public/audio/`) to GitHub in a SINGLE commit so Vercel
 * triggers one clean automatic deployment across every phone and device.
 */
export async function publishConfigToGithub(
  config: EventConfig,
  target: GithubPublishTarget,
  onProgress?: (status: string) => void
): Promise<GithubPublishResult> {
  const owner = target.owner.trim();
  const repo = target.repo.trim();
  const branch = target.branch.trim() || 'main';
  const token = target.token.trim();

  if (!owner || !repo || !token) {
    throw new Error('Please enter your GitHub Owner, Repository, and Personal Access Token.');
  }

  const baseApi = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const publishedConfig = structuredClone(config);
  const treeEntries: Array<{
    path: string;
    mode: '100644';
    type: 'blob';
    sha: string;
  }> = [];

  const stamp = Date.now().toString(36);
  let assetIndex = 0;

  const uploadMediaIfDataUrl = async (
    value: string,
    folder: 'images' | 'audio',
    slug: string
  ): Promise<string> => {
    if (!value || !value.startsWith('data:')) return value;
    const parsed = parseDataUrl(value);
    if (!parsed) return value;

    assetIndex += 1;
    const ext = extensionFromMime(parsed.mime);
    const fileName = `${slug}-${stamp}-${assetIndex}.${ext}`;
    const repoPath = `public/${folder}/${fileName}`;

    onProgress?.(`Uploading ${folder === 'audio' ? 'soundtrack' : 'photo'} (${fileName})...`);
    const blob = await ghRequest<{ sha: string }>(`${baseApi}/git/blobs`, token, {
      method: 'POST',
      body: JSON.stringify({
        content: parsed.base64,
        encoding: 'base64',
      }),
    });

    treeEntries.push({
      path: repoPath,
      mode: '100644',
      type: 'blob',
      sha: blob.sha,
    });

    return `./${folder}/${fileName}`;
  };

  // 1. Convert any local data: uploads inside config into real static files under public/
  publishedConfig.hero.backgroundImage = await uploadMediaIfDataUrl(
    publishedConfig.hero.backgroundImage,
    'images',
    'hero'
  );
  publishedConfig.venue.image = await uploadMediaIfDataUrl(
    publishedConfig.venue.image,
    'images',
    'venue'
  );
  for (let i = 0; i < publishedConfig.story.chapters.length; i += 1) {
    publishedConfig.story.chapters[i].image = await uploadMediaIfDataUrl(
      publishedConfig.story.chapters[i].image,
      'images',
      `story-${i + 1}`
    );
  }
  for (let i = 0; i < publishedConfig.gallery.photos.length; i += 1) {
    publishedConfig.gallery.photos[i].src = await uploadMediaIfDataUrl(
      publishedConfig.gallery.photos[i].src,
      'images',
      `gallery-${i + 1}`
    );
  }
  if (publishedConfig.music.audioUrl) {
    publishedConfig.music.audioUrl = await uploadMediaIfDataUrl(
      publishedConfig.music.audioUrl,
      'audio',
      'soundtrack'
    );
  }

  // 2. Fetch current branch HEAD commit & tree
  onProgress?.('Preparing repository update...');
  const ref = await ghRequest<{ object: { sha: string } }>(
    `${baseApi}/git/ref/heads/${encodeURIComponent(branch)}`,
    token
  );
  const headCommitSha = ref.object.sha;

  const headCommit = await ghRequest<{ tree: { sha: string } }>(
    `${baseApi}/git/commits/${headCommitSha}`,
    token
  );

  // 3. Create blob for src/config/event.ts
  onProgress?.('Saving configuration to src/config/event.ts...');
  const tsSource = exportConfigAsTs(publishedConfig);
  const configBlob = await ghRequest<{ sha: string }>(`${baseApi}/git/blobs`, token, {
    method: 'POST',
    body: JSON.stringify({
      content: utf8ToBase64(tsSource),
      encoding: 'base64',
    }),
  });

  treeEntries.push({
    path: 'src/config/event.ts',
    mode: '100644',
    type: 'blob',
    sha: configBlob.sha,
  });

  // 4. Create tree, commit, and fast-forward branch
  const newTree = await ghRequest<{ sha: string }>(`${baseApi}/git/trees`, token, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: headCommit.tree.sha,
      tree: treeEntries,
    }),
  });

  const displayPair = publishedConfig.hero.secondaryName.trim()
    ? `${publishedConfig.hero.primaryName} & ${publishedConfig.hero.secondaryName}`
    : publishedConfig.hero.primaryName;

  onProgress?.('Publishing commit to trigger Vercel deploy...');
  const commit = await ghRequest<{ sha: string; html_url: string }>(
    `${baseApi}/git/commits`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({
        message: `Publish invitation update (${displayPair})`,
        tree: newTree.sha,
        parents: [headCommitSha],
      }),
    }
  );

  await ghRequest(`${baseApi}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: 'PATCH',
    body: JSON.stringify({
      sha: commit.sha,
      force: false,
    }),
  });

  return {
    commitSha: commit.sha,
    commitUrl: commit.html_url || `https://github.com/${owner}/${repo}/commit/${commit.sha}`,
    uploadedFiles: Math.max(0, treeEntries.length - 1),
    publishedConfig,
  };
}
