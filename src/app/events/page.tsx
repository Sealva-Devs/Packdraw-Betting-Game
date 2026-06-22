import React from "react";
import { EventsPage } from "@/components/events/EventsPage";
import { getEventData, type EventData } from "@/lib/api/events";

export default async function EventsPageRoute() {
  const fallback: EventData = {
    id: "fallback",
    type: "daily-raffle",
    title: "Daily Raffle",
    prizePool: "$0.00",
    timeRemaining: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    description: "",
    winners: [],
    totalWinners: 0,
  };

  let eventData: EventData = fallback;
  try {
    // Fetch daily raffle data by default
    eventData = await getEventData("daily-raffle");
  } catch (error) {
    console.error("Error fetching events in server component:", error);
    // Fall back to client-side fetch on mount
  }

  return <EventsPage initialEventData={eventData} />;
}