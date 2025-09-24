import type { NextRequest } from "next/server";
import { runPipeline } from "@/lib/api/pipe";
import { createAthlete, getAthletes, requireAuth, requireBody } from "@/lib/api/step";

export async function GET(req: NextRequest) {
    return runPipeline({ req }, [getAthletes]);
}

export async function POST(req: NextRequest) {
    return runPipeline({ req }, [
        requireBody,
        requireAuth, 
        createAthlete
    ]);
}
