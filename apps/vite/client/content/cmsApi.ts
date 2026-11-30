import type { CmsDoc } from "./cmsTypes"

const API_URL = "/api/cms.php"

type ApiResult<T> = T & { ok: boolean; error?: string }

async function request<T>(action: string, init?: RequestInit): Promise<ApiResult<T>> {
  let response: Response
  try {
    const headers = new Headers(init?.headers)
    response = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, {
      credentials: "same-origin",
      cache: "no-store",
      ...init,
      headers,
    })
  } catch {
    throw new Error("Could not reach the IndoWebsite CMS. Check that the new hosting files are installed.")
  }
  const body = (await response.json().catch(() => null)) as ApiResult<T> | null
  if (!response.ok || !body?.ok) throw new Error(body?.error || "The IndoWebsite CMS request failed.")
  return body
}

function postJson<T>(action: string, body: unknown) {
  return request<T>(action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
}

export const cmsApi = {
  status: () => request<{ authenticated: boolean; setupRequired: boolean; hasPublished: boolean }>("status"),
  published: () => request<{ content: CmsDoc | null; publishedAt: string | null }>("published"),
  draft: () => request<{ draft: CmsDoc | null; published: CmsDoc | null; draftSavedAt: string | null; publishedAt: string | null }>("draft"),
  setup: (setupKey: string, password: string) => postJson("setup", { setupKey, password }),
  login: (password: string) => postJson("login", { password }),
  logout: () => postJson("logout", {}),
  save: (content: CmsDoc) => postJson<{ savedAt: string }>("save", { content }),
  publish: (content: CmsDoc) => postJson<{ savedAt: string; publishedAt: string }>("publish", { content }),
  upload: async (id: string, file: Blob, name: string) => {
    const form = new FormData()
    form.set("id", id)
    form.set("file", file, name)
    return request<{ src: string }>("upload", { method: "POST", body: form })
  },
}
