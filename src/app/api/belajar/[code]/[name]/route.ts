import { readImage } from '../../../../../lib/learn'

export async function GET(_request: Request, { params }: { params: Promise<{ code: string; name: string }> }): Promise<Response> {
  const { code, name } = await params
  return (await readImage(code, name).catch(() => null)) ?? new Response(null, { status: 404 })
}
