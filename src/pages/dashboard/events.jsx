import React, { useEffect, useState, useMemo } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";

// Adjust this to match your backend route
const API_URL = "/api/student";

export function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [joinedEventId, setJoinedEventId] = useState(null);

  // Filters and sorting
  const [eventTypeFilter, setEventTypeFilter] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortField, setSortField] = useState("start_date");
  const [sortOrder, setSortOrder] = useState("asc");

  useEffect(() => {
    async function fetchEvents() {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/events`);
        if (!res.ok) throw new Error("Failed to fetch events");
        const data = await res.json();
        setEvents(data);
      } catch (err) {
        setError(err.message || "An error occurred.");
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  // Filter to only published and preview events
  const filteredEvents = useMemo(() => {
    return events
      .filter(e => ["published", "unpublished"].includes((e.event_status || "").toLowerCase()))
      .filter(e => {
        const matchesType = eventTypeFilter ? (e.type || "").toLowerCase() === eventTypeFilter : true;
        const matchesRegion = regionFilter ? (e.region || "").toLowerCase() === regionFilter : true;
        const matchesStatus = statusFilter ? (e.event_status || "").toLowerCase() === statusFilter : true;
        return matchesType && matchesRegion && matchesStatus;
      });
  }, [events, eventTypeFilter, regionFilter, statusFilter]);

  // Sort events
  const sortedEvents = useMemo(() => {
    return [...filteredEvents].sort((a, b) => {
      const aVal = sortField.includes("date") ? new Date(a[sortField]) : a[sortField];
      const bVal = sortField.includes("date") ? new Date(b[sortField]) : b[sortField];
      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredEvents, sortField, sortOrder]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Method to handle the event joining.
  const handleJoinEvent = async (eventId) => {
  const userId = localStorage.getItem("userId");
  if (!userId) return alert("Please log in first");

  try {
    const userNow = await fetch(`/api/user/get/userProfile/${userId}`); 
    const response = await fetch(`${API_URL}/join/event/${eventId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
    })
    // if( userNow.profile.role !== "teacher") {
    //   const response = await fetch(``);
    // }else{
    //     const response = await fetch(`${API_URL}/join/event/${eventId}`, {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({ userId }),
    //   });

    
    

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    alert("You have successfully joined the event!");
    setJoinedEventId(eventId);
  } catch (err) {
    console.error(err);
    alert(err.message || "Failed to join event.");
  }
};

  // Check if user already joined an event
  useEffect(() => {
  const fetchJoinedEvent = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    try {
      const res = await fetch(`${API_URL}/event/${userId}`);
      const data = await res.json();

      if (res.ok && data.eventId) {
        setJoinedEventId(data.eventId);
      }
    } catch (err) {
      console.error("Failed to check joined event", err);
    }
  };

  fetchJoinedEvent();
}, []);



  return (
    <div className="mt-8 mb-8 px-4 flex flex-col gap-8">
      <Card className="bg-white border border-blue-200 rounded-lg shadow-sm">
        <CardHeader className="mb-4 p-6 bg-blue-100 border-b border-blue-300 rounded-t-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Typography variant="h6" className="text-blue-900 font-semibold text-3xl">
            Events
          </Typography>

          <div className="flex flex-wrap gap-3">
            <select
              className="p-2 text-sm rounded-lg border border-blue-300 bg-white text-blue-900"
              value={eventTypeFilter}
              onChange={(e) => setEventTypeFilter(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="district">District</option>
              <option value="regional">Regional</option>
              <option value="international">International</option>
            </select>

            <select
              className="p-2 text-sm rounded-lg border border-blue-300 bg-white text-blue-900"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
            >
              <option value="">All Regions</option>
              <option value="district1">District 1</option>
              <option value="district2">District 2</option>
              <option value="regional">Regional</option>
              <option value="international">International</option>
            </select>

            
          </div>
        </CardHeader>

        <CardBody className="overflow-x-auto px-0 pt-0 pb-4">
          {loading ? (
            <Typography className="text-center text-blue-900 py-4">Loading events...</Typography>
          ) : error ? (
            <Typography className="text-center text-red-500 py-4">{error}</Typography>
          ) : sortedEvents.length === 0 ? (
            <Typography className="text-center text-blue-900 py-4">No events found.</Typography>
          ) : (
            <table className="w-full min-w-[640px] table-auto text-blue-900">
              <thead className="bg-blue-100">
                <tr>
                  {["Name", "Venue", "Region", "Date", "Time", "Action"].map((label) => (
                    <th
                      key={label}
                      className="border-b border-blue-300 py-3 px-5 text-left text-xs font-bold uppercase text-blue-800"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedEvents.map((event, idx) => (
                  <tr key={event.eventid} className="hover:bg-blue-50">
                    <td className="py-3 px-5 border-b border-blue-200 font-semibold">{event.name}</td>
                    <td className="py-3 px-5 border-b border-blue-200">{event.venue}</td>
                    <td className="py-3 px-5 border-b border-blue-200">{event.region}</td>
                    <td className="py-3 px-5 border-b border-blue-200">
                      {new Date(event.start_date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-5 border-b border-blue-200">{event.start_time}</td>
                    <td className="py-3 px-5 border-b border-blue-200">
                      {event.event_status.toLowerCase() === "published" ? (
                        joinedEventId && joinedEventId !== event.eventid ? (
                          <span className="text-gray-400 italic">Already joined another event</span>
                        ) : joinedEventId === event.eventid ? (
                          <span className="text-green-600 font-medium">Joined</span>
                        ) : (
                          <Button
                            onClick={() => handleJoinEvent(event.eventid)}
                            variant="filled"
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            Join
                          </Button>
                        )
                      ) : (
                        <span className="text-yellow-600 font-medium">Coming soon</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default Events;
