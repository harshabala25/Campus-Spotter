import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await supabase
    .from("spots")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Could not load study spots. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 }
    );
  }

  const { name, wifi_rating, has_outlets, note } = body as Record<
    string,
    unknown
  >;

  if (typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json(
      { error: "Name is required." },
      { status: 400 }
    );
  }

  if (
    typeof wifi_rating !== "number" ||
    !Number.isInteger(wifi_rating) ||
    wifi_rating < 1 ||
    wifi_rating > 5
  ) {
    return NextResponse.json(
      { error: "Wi-Fi rating must be a whole number from 1 to 5." },
      { status: 400 }
    );
  }

  if (has_outlets !== undefined && typeof has_outlets !== "boolean") {
    return NextResponse.json(
      { error: "Outlets must be true or false." },
      { status: 400 }
    );
  }

  if (note !== undefined && note !== null && typeof note !== "string") {
    return NextResponse.json(
      { error: "Note must be text." },
      { status: 400 }
    );
  }

  const cleanNote = typeof note === "string" ? note.trim() : "";

  const { data, error } = await supabase
    .from("spots")
    .insert({
      name: name.trim(),
      wifi_rating,
      has_outlets: has_outlets ?? false,
      note: cleanNote === "" ? null : cleanNote,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Could not save the study spot. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}
