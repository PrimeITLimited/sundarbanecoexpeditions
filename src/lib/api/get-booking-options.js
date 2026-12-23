import { loadCollection } from "./client";
import { InvalidDataError } from "./errors";

const RESOURCE = "booking-options";

export async function getBookingOptions() {
  const data = await loadCollection(RESOURCE);
  if (!data?.bookingTabs || !data?.bookingDestinations || !data?.countries) {
    throw new InvalidDataError(RESOURCE, "Missing required booking option lists");
  }
  return data;
}
