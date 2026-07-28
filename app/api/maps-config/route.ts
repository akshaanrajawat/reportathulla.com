export const dynamic = "force-dynamic";

export async function GET() {
  const apiKey = process.env.GOOGLE_MAPS_BROWSER_KEY?.trim() ?? "";

  return Response.json(
    {
      apiKey: apiKey || null,
    },
    {
      headers: {
        "Cache-Control": "private, max-age=300",
      },
    },
  );
}
