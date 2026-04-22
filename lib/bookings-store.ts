import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { prepareBookingUpdate } from "./booking-updates.ts";
import { getBookingEstimate } from "./booking-model.ts";
import type {
  BookingFormInput,
  BookingRecord,
} from "./booking-model.ts";
import type { BookingUpdateInput } from "./booking-updates.ts";
import { getSupabaseAdminClient, hasSupabaseServerEnv } from "./supabase-server.ts";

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
  assigned_driver_id: string | null;
  assigned_driver_name: string | null;
  estimated_price_cents: number;
  created_at: string;
  updated_at: string;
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
    assignedDriverId: row.assigned_driver_id,
    assignedDriverName: row.assigned_driver_name,
    estimatedPriceCents: row.estimated_price_cents,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? row.created_at,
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
    assigned_driver_id: record.assignedDriverId,
    assigned_driver_name: record.assignedDriverName,
    estimated_price_cents: record.estimatedPriceCents,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
  };
}

export async function listBookings() {
  if (hasSupabaseServerEnv()) {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .select(
        "id, pickup_address, dropoff_address, load_size, loading_help, timing, notes, status, assigned_driver_id, assigned_driver_name, estimated_price_cents, created_at, updated_at",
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
    assignedDriverId: null,
    assignedDriverName: null,
    estimatedPriceCents: getBookingEstimate(input),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (hasSupabaseServerEnv()) {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .insert(toBookingRow(booking))
      .select(
        "id, pickup_address, dropoff_address, load_size, loading_help, timing, notes, status, assigned_driver_id, assigned_driver_name, estimated_price_cents, created_at, updated_at",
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

export async function updateBooking(bookingId: string, input: BookingUpdateInput) {
  if (hasSupabaseServerEnv()) {
    const bookings = await listBookings();
    const current = bookings.find((booking) => booking.id === bookingId);

    if (!current) {
      throw new Error("Booking not found.");
    }

    const next = prepareBookingUpdate(current, input);
    const updatedAt = new Date().toISOString();
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .update({
        status: next.status,
        assigned_driver_id: next.assignedDriverId,
        assigned_driver_name: next.assignedDriverName,
        updated_at: updatedAt,
      })
      .eq("id", bookingId)
      .select(
        "id, pickup_address, dropoff_address, load_size, loading_help, timing, notes, status, assigned_driver_id, assigned_driver_name, estimated_price_cents, created_at, updated_at",
      )
      .single();

    if (error) {
      throw new Error(`Failed to update booking in Supabase: ${error.message}`);
    }

    return mapBookingRow(data as BookingRow);
  }

  const bookings = await readBookings();
  const current = bookings.find((booking) => booking.id === bookingId);

  if (!current) {
    throw new Error("Booking not found.");
  }

  const next = prepareBookingUpdate(current, input);
  const updatedBooking: BookingRecord = {
    ...current,
    ...next,
    updatedAt: new Date().toISOString(),
  };

  await writeBookings(
    bookings.map((booking) => (booking.id === bookingId ? updatedBooking : booking)),
  );

  return updatedBooking;
}
