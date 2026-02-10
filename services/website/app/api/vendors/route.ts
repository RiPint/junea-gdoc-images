import { NextResponse } from "next/server";
import { fetchVendorsServer } from "@/lib/vendor-queries";

export async function GET() {
  const result = await fetchVendorsServer();
  return NextResponse.json(result);
}
