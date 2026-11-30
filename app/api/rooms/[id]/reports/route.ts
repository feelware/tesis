import { NextResponse, type NextRequest } from "next/server";
import {
  createImprecisionReport,
  errorResponse,
  getServerPayload,
  listImprecisionReports,
  readJson,
  requireUser,
} from "@/lib/game/server";

export const GET = async (
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) => {
  try {
    const { id } = await context.params;
    const payload = await getServerPayload();
    const user = await requireUser(payload, request.headers);
    const reports = await listImprecisionReports(payload, user, id);
    return NextResponse.json({ reports });
  } catch (error) {
    return errorResponse(error);
  }
};

export const POST = async (
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) => {
  try {
    const { id } = await context.params;
    const payload = await getServerPayload();
    const user = await requireUser(payload, request.headers);
    const body = await readJson(request);
    const result = await createImprecisionReport(payload, user, id, body);
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
};
