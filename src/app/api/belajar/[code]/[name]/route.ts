import { readFile } from '../../../../../lib/learn'

export async function GET(_request: Request, { params }: { params: Promise<{ code: string; name: string }> }): Promise<Response> {
  const { code, name } = await params
  return (await readFile(code, name).catch(() => null)) ?? new Response(null, { status: 404 })
}
