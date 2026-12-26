import { sampleTalks } from "@/features/speech/server/sampleTalks";

export async function GET() {
  return Response.json(sampleTalks);
}
