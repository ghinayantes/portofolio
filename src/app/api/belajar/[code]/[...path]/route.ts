import { readFile } from '../../../../../lib/learn'

export async function GET(_request: Request, { params }: { params: Promise<{ code: string; path: string[] }> }): Promise<Response> {
  const { code, path } = await params
  return (await readFile(code, path.join('/')).catch(() => null)) ?? new Response(null, { status: 404 })
}
