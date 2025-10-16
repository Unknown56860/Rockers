import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ 
    message: "Good!", 
    timestamp: new Date().toISOString()
  });
}
