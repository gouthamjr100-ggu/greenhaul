import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { BookingFormInput, BookingRecord, getBookingEstimate } from "./booking-model";
import { getSupabaseAdminClient, hasSupabaseServerEnv } from "./supabase-server";

const dataDirectory = path.join(process.cwd(), "data");
const bookingsPath = path.join(dataDirectory, "bookings.json");

type BookingRow = {
  id: string;
  pickup_address: string;
  dropoff_address: string;
  load_size: BookingRecord["loadSize"];
  loading_help: boolean;
  timing: BookingRecord["timing"];
  notes: string;
  status: BookingRecord["status"];
  estimated_price_cents: number;
  created_at: string;
};

async function ensureBookingsFile() {
  await mkdir(dataDirectory, { recursive: true });

  try {
    await readFile(bookingsPath, "utf8");
  } catch {
    await writeFile(bookingsPath, "[]\n", "utf8");
  }
}

async function readBookings() {
  await ensureBookingsFile();
  const fileContents = await readFile(bookingsPath, "utf8");
  const parsed = JSON.parse(fileContents) as BookingRecord[];
  return parsed.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

async function writeBookings(bookings: BookingRecord[]) {
  await ensureBookingsFile();
  await writeFile(bookingsPath, JSON.stringify(bookings, null, 2) + "\n", "utf8");
}

function buildBookingId() {
  const timestamp = Date.now().toString().slice(-6);
  const suffix = Math.floor(10 + Math.random() * 90);
  return `GH-${timestamp}${suffix}`;
}

function mapBookingRow(row: BookingRow): BookingRecord {
  return {
    id: row.id,
    pickupAddress: row.pickup_address,
    dropoffAddress: row.dropoff_address,
    loadSize: row.load_size,
    loadingHelp: row.loading_help,
    timing: row.timing,
    notes: row.notes,
    status: row.status,
    estimatedPriceCents: row.estimated_price_cents,
    createdAt: row.created_at,
  };
}

function toBookingRow(record: BookingRecord): BookingRow {
  return {
    id: record.id,
    pickup_address: record.pickupAddress,
    dropoff_address: record.dropoffAddress,
    load_size: record.loadSize,
    loading_help: record.loadingHelp,
    timing: record.timing,
    notes: record.notes,
    status: record.status,
    estimated_price_cents: record.estimatedPriceCents,
    created_at: record.createdAt,
  };
}

export async function listBookings() {
  if (hasSupabaseServerEnv()) {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .select(
        "id, pickup_address, dropoff_address, load_size, loading_help, timing, notes, status, estimated_price_cents, created_at",
      )
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to load bookings from Supabase: ${error.message}`);
    }

    return (data ?? []).map((row) => mapBookingRow(row as BookingRow));
  }

  return readBookings();
}

export async function createBooking(input: BookingFormInput) {
  const booking: BookingRecord = {
    ...input,
    id: buildBookingId(),
    status: "submitted",
    estimatedPriceCents: getBookingEstimate(input),
    createdAt: new Date().toISOString(),
  };

  if (hasSupabaseServerEnv()) {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .insert(toBookingRow(booking))
      .select(
        "id, pickup_address, dropoff_address, load_size, loading_help, timing, notes, status, estimated_price_cents, created_at",
      )
      .single();

    if (error) {
      throw new Error(`Failed to create booking in Supabase: ${error.message}`);
    }

    return mapBookingRow(data as BookingRow);
  }

  const bookings = await readBookings();
  await writeBookings([booking, ...bookings]);

  return booking;
}
