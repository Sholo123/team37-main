import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardBody, Button, Spinner, Typography } from "@material-tailwind/react";
import { ChevronUpIcon, ChevronDownIcon } from "@heroicons/react/24/solid";

const API_URL = "/api/admin";

export default function AdminEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [eventTypeFilter, setEventTypeFilter] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState(""); 
  const [sortField, setSortField] = useState("start_date");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    async function fetchEvents() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_URL}/events/getAll`);
        if (!response.ok) throw new Error("Failed to fetch events.");
        const data = await response.json();
        setEvents(data);
      } catch (err) {
        setError(err.message || "Failed to load events.");
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [eventTypeFilter, regionFilter, statusFilter]);

  const uniqueRegions = useMemo(() => {
    const regions = events.map((e) => e.region).filter(Boolean);
    return Array.from(new Set(regions));
  }, [events]);

  const statusCounts = useMemo(() => {
    const counts = { published: 0, unpublished: 0 };
    for (const e of events) {
      const status = (e.event_status || "").toLowerCase();
      if (counts.hasOwnProperty(status)) counts[status]++;
    }
    return counts;
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const matchesStatus = statusFilter ? (e.event_status || "").toLowerCase() === statusFilter : true;
      const matchesType = eventTypeFilter ? (e.type || "").toLowerCase() === eventTypeFilter : true;
      const matchesRegion = regionFilter ? (e.region || "") === regionFilter : true;
      return matchesStatus && matchesType && matchesRegion;
    });
  }, [events, statusFilter, eventTypeFilter, regionFilter]);

  const sortedEvents = useMemo(() => {
    let sorted = [...filteredEvents];
    sorted.sort((a, b) => {
      let aVal, bVal;
      if (sortField === "start_date") {
        aVal = new Date(a.start_date);
        bVal = new Date(b.start_date);
      } else if (sortField === "start_time") {
        aVal = a.start_time;
        bVal = b.start_time;
      } else {
        aVal = a[sortField];
        bVal = b[sortField];
      }
      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredEvents, sortField, sortOrder]);

  const paginatedEvents = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return sortedEvents.slice(indexOfFirstItem, indexOfLastItem);
  }, [sortedEvents, currentPage]);

  const totalPages = Math.ceil(sortedEvents.length / itemsPerPage);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const updateEventStatus = async (eventid, newStatus) => {
    try {
      const response = await fetch(`${API_URL}/events/status/${eventid}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) throw new Error("Failed to update status");
      setEvents((prev) =>
        prev.map((e) => (e.eventid === eventid ? { ...e, event_status: newStatus } : e))
      );
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteEvent = async (eventid) => {
    try {
      const response = await fetch(`${API_URL}/${eventid}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete event.");
      setEvents((prev) => prev.filter((e) => e.eventid !== eventid));
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="mb-8 mt-2 w-full">
        <div className="rounded-[10px] bg-white shadow">
          <h2 className="text-[#303651] text-[26px] font-semibold py-[19px] px-[30px] border-b border-[#E6E8F0]">
            Events
          </h2>
          <div className="px-[30px]">
            <ul className="flex flex-row gap-4 py-2">
              {["unpublished", "published"].map((status) => (
                <li key={status}>
                  <button
                    onClick={() => setStatusFilter(status)}
                    className={`text-blue-600 font-medium hover:underline ${
                      statusFilter === status ? "underline" : ""
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}{" "}
                    <span className="text-gray-500">({statusCounts[status]})</span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => setStatusFilter("")}
                  className={`text-gray-600 font-medium hover:underline ${
                    statusFilter === "" ? "underline" : ""
                  }`}
                >
                  All ({events.length})
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-4">
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <select
            className="p-2 rounded-lg border bg-white text-blue-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-400 focus:outline-none shadow-sm"
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="district">District</option>
            <option value="regional">Regional</option>
            <option value="international">International</option>
          </select>

          <select
            className="p-2 rounded-lg border bg-white text-blue-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-400 focus:outline-none shadow-sm"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
          >
            <option value="">All Regions</option>
            {uniqueRegions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>

        <Link
          to="/events/create"
          className="px-6 py-2 border border-blue-700 text-white bg-blue-700 rounded-lg font-semibold transition-colors duration-300 shadow-sm text-center"
        >
          + Create Event
        </Link>
      </div>

      <Card className="w-full max-w-6xl bg-white border border-blue-200 overflow-hidden shadow-xl">
        <CardBody className="overflow-x-auto px-0 pt-0 pb-8 bg-white rounded-b-2xl">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Spinner color="blue" className="h-12 w-12 mb-4" />
              <Typography color="blue" className="text-center text-lg font-medium">
                Loading events...
              </Typography>
            </div>
          ) : error ? (
            <Typography color="red" className="text-center py-8 text-lg font-medium">
              {error}
            </Typography>
          ) : sortedEvents.length === 0 ? (
            <Typography color="blue" className="text-center py-8 text-lg font-medium">
              No events found.
            </Typography>
          ) : (
            <div className="w-full min-w-[350px] md:min-w-[700px]">
              <table className="w-full table-auto text-blue-900">
                <thead>
                  <tr>
                    {["Type", "Venue", "Region", "Date", "Time", "Actions"].map((el) => {
                      const isSortable = el === "Date" || el === "Time";
                      const sortKey = el === "Date" ? "start_date" : el === "Time" ? "start_time" : "";
                      return (
                        <th
                          key={el}
                          className={`border-b border-blue-200 py-4 px-6 text-left text-blue-700 text-xs font-bold uppercase bg-blue-50 ${
                            isSortable ? "cursor-pointer select-none" : ""
                          }`}
                          onClick={isSortable ? () => handleSort(sortKey) : undefined}
                        >
                          <span className="flex items-center gap-1">
                            {el}
                            {sortField === sortKey &&
                              (sortOrder === "asc" ? (
                                <ChevronUpIcon className="w-4 h-4 inline" />
                              ) : (
                                <ChevronDownIcon className="w-4 h-4 inline" />
                              ))}
                            {isSortable && sortField !== sortKey && (
                              <ChevronUpIcon className="w-4 h-4 opacity-30 inline" />
                            )}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {paginatedEvents.map(({ eventid, type, venue, region, start_date, start_time, event_status }) => (
                    <tr
                      key={eventid}
                      className={`hover:bg-blue-100/60 transition-colors ${
                        event_status === "published" ? "cursor-pointer" : "cursor-not-allowed"
                      }`}
                      onClick={() =>
                        event_status === "published" && navigate(`/admin/view/event/${eventid}`)
                      }
                    >
                      <td className="py-4 px-6 border-b border-blue-100 font-semibold">{type}</td>
                      <td className="py-4 px-6 border-b border-blue-100">{venue}</td>
                      <td className="py-4 px-6 border-b border-blue-100">{region}</td>
                      <td className="py-4 px-6 border-b border-blue-100">
                        {new Date(start_date).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6 border-b border-blue-100">{start_time}</td>
                      <td className="py-4 px-6 border-b border-blue-100 text-right space-x-2">
                        {event_status === "unpublished" && (
                          <div className="flex flex-row items-center gap-2">
                            <Button size="sm" color="blue" onClick={(e) => {
                              e.stopPropagation();
                              updateEventStatus(eventid, "published");
                            }}>
                              Publish
                            </Button>
                            <Button size="sm" color="red" onClick={(e) => {
                              e.stopPropagation();
                              deleteEvent(eventid);
                            }}>
                              Delete
                            </Button>
                          </div>
                        )}
                        {event_status === "published" && (
                          <div className="flex flex-row items-center gap-2">
                            <Button size="sm" color="gray" onClick={(e) => {
                              e.stopPropagation();
                              updateEventStatus(eventid, "unpublished");
                            }}>
                              Unpublish
                            </Button>
                            <Button size="sm" color="red" onClick={(e) => {
                              e.stopPropagation();
                              deleteEvent(eventid);
                            }}>
                              Delete
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {sortedEvents.length > 0 && (
            <div className="flex items-center justify-between border-t border-blue-gray-50 p-4">
              <Button
                variant="outlined"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Typography color="gray" className="font-normal">
                Page <strong className="text-gray-900">{currentPage}</strong> of{" "}
                <strong className="text-gray-900">{totalPages}</strong>
              </Typography>
              <Button
                variant="outlined"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
