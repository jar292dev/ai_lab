export function slugify(text: string): string {
  const slug = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "")
  return slug || "issue"
}

export function branchName(issueNumber: number, title: string): string {
  return `issue/${issueNumber}-${slugify(title)}`
}

export function worktreeName(issueNumber: number): string {
  return `issue-${issueNumber}`
}
