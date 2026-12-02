import { NextResponse } from "next/server";
import { executerPipeline } from "@/lib/pipeline";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Appelé chaque matin par Vercel Cron (voir vercel.json), protégé par CRON_SECRET. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ erreur: "non autorisé" }, { status: 401 });
  }
  const rapport = await executerPipeline();
  return NextResponse.json(rapport);
}
