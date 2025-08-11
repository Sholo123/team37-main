import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardBody, Typography, Input, Button, Dialog, DialogHeader, DialogBody, DialogFooter, Spinner } from "@material-tailwind/react";
// Import toast for notifications
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { DashboardNavbar } from "@/widgets/layout";
import bg from "../../assets/img/dashboard-bg-shape-1.jpg";

const API_URL = "/api/admin";

export default function AboutEvent() {
    // Get event ID from URL params
    const { eventid } = useParams();
    const navigate = useNavigate();
    // State for event data
    const [event, setEvent] = useState(null);
    // Loading and error states
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    // State for editable form data
    const [editData, setEditData] = useState({});
    // State for save operation
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState(null);
    // State for validation errors
    const [errors, setErrors] = useState({});
    // State for delete operation
    const [deleting, setDeleting] = useState(false);
    // State for confirmation dialog
    const [openDialog, setOpenDialog] = useState(false);
    // Track initial data for dirty check
    const [initialEditData, setInitialEditData] = useState({});

    // Today's date in yyyy-mm-dd format
    const today = new Date();
    const minEventDate = new Date(today);
    minEventDate.setDate(today.getDate() + 14); // 14 days from today
    const minEventDateStr = minEventDate.toISOString().split('T')[0];
    // Calculate registration opening and closing dates dynamically
    let registrationOpeningDate = '';
    let registrationClosingDate = '';
    let judgeRegError = '';
    if (editData.eventStartDate) {
        const startDate = new Date(editData.eventStartDate);
        const opening = new Date(startDate);
        opening.setDate(opening.getDate() - 14);
        registrationOpeningDate = opening.toISOString().split('T')[0];
        registrationClosingDate = editData.eventStartDate;
        if (registrationOpeningDate < today) {
            judgeRegError = `Judge registration would open before today. Please pick a later event start date.`;
        }
    }

    // Fetch event details on mount
    useEffect(() => {
        async function fetchEvent() {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`${API_URL}/${eventid}`);
                if (!response.ok) throw new Error("Failed to fetch event details.");
                const data = await response.json();
                // Map server response to local editData fields
                const mapped = {
                    expoForum: data.type || '',
                    hostPlace: data.region || '',
                    venue: data.venue || '',
                    eventStartDate: data.start_date ? data.start_date.slice(0, 10) : '',
                    eventCloseDate: data.end_date ? data.end_date.slice(0, 10) : '',
                    eventStartTime: data.start_time || '',
                    eventEndTime: data.end_time || '',
                };
                setEvent(data);
                setEditData(mapped);
                setInitialEditData(mapped);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        fetchEvent();
    }, [eventid]);

    // Check if form is dirty (any field changed)
    const isDirty = React.useMemo(() => {
        return Object.keys(initialEditData).some(
            key => editData[key] !== initialEditData[key]
        );
    }, [editData, initialEditData]);

    // Validation function for form fields
    const validate = () => {
        const newErrors = {};
        if (!editData.expoForum) newErrors.expoForum = 'Event Type is required.';
        if (!editData.hostPlace) newErrors.hostPlace = 'Region is required.';
        if (!editData.venue) newErrors.venue = 'Venue is required.';
        if (!editData.eventStartDate) newErrors.eventStartDate = 'Start date is required.';
        if (!editData.eventCloseDate) newErrors.eventCloseDate = 'End date is required.';
        if (!editData.eventStartTime) newErrors.eventStartTime = 'Start time is required.';
        if (!editData.eventEndTime) newErrors.eventEndTime = 'End time is required.';
        if (editData.eventStartDate && editData.eventCloseDate && editData.eventCloseDate < editData.eventStartDate) {
            newErrors.eventCloseDate = 'End date cannot be before start date.';
        }
        if (judgeRegError) newErrors.eventStartDate = judgeRegError;
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle input changes
    const handleChange = (e) => {
        setEditData({ ...editData, [e.target.name]: e.target.value });
    };

    // Handle save/update event
    const handleSave = async () => {
        if (!validate()) return;
        setSaving(true);
        setSaveError(null);
        try {
            // Calculate openingDate and closingDate based on eventStartDate
            let openingDate = "";
            let closingDate = "";
            if (editData.eventStartDate) {
                const startDate = new Date(editData.eventStartDate);
                const opening = new Date(startDate);
                opening.setDate(opening.getDate() - 14); // 14 days before start
                openingDate = opening.toISOString().split('T')[0];
                closingDate = editData.eventStartDate;
            }
            const body = {
                expoForum: editData.expoForum,
                hostPlace: editData.hostPlace,
                venue: editData.venue,
                openingDate,
                closingDate,
                eventStartDate: editData.eventStartDate,
                eventCloseDate: editData.eventCloseDate,
                eventStartTime: editData.eventStartTime,
                eventEndTime: editData.eventEndTime,
            };
            const response = await fetch(`${API_URL}/${eventid}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            if (!response.ok) throw new Error("Failed to update event.");
            // Don't clear the form, just show success
            toast.success("Event updated successfully!");
            // Optionally update initialEditData to allow further edits
            setInitialEditData(editData);
        } catch (err) {
            setSaveError(err.message);
            toast.error("Failed to update event.");
        } finally {
            setSaving(false);
        }
    };

    // Handle event deletion with confirmation dialog
    const handleDelete = async () => {
        setDeleting(true);
        try {
            const response = await fetch(`${API_URL}/${eventid}`, {
                method: "DELETE",
            });
            if (!response.ok) throw new Error("Failed to cancel event.");
            toast.success("Event cancelled successfully!");
            navigate("/events");
        } catch (err) {
            toast.error("Failed to cancel event.");
        } finally {
            setDeleting(false);
            setOpenDialog(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 to-blue-300">
            <Spinner color="blue" className="h-16 w-16 mb-6" />
            <h2 className="text-blue-700 text-2xl font-bold">Loading event details...</h2>
        </div>
    );
    if (error) return <Typography color="red" className="p-8 text-center">{error}</Typography>;
    if (!event) return null;

    return (
        <div className="min-h-screen flex flex-col items-center" style={{ backgroundImage: `url(${bg})` }}>
            <DashboardNavbar />
            <div className="w-full max-w-2xl bg-white border border-blue-200 rounded-2xl shadow-xl">
                {/* Header and back link */}
                <div className="flex justify-between items-center mb-8 p-8 bg-gradient-to-r from-blue-700 to-blue-500 rounded-t-2xl shadow-md">
                    <h1 className="text-3xl font-bold text-white">Event Details</h1>
                    <Button variant="filled" color="blue" onClick={() => navigate(-1)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors duration-300">
                        &larr; Back
                    </Button>
                </div>
                {/* Editable event details form */}
                <div className="bg-white p-8 rounded-b-2xl shadow-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Event Type (not editable) */}
                        <div>
                            <label className="block mb-1 text-blue-900 font-semibold">Event Type</label>
                            <input
                                className="bg-blue-50 text-blue-900 p-3 rounded-lg border border-blue-200 w-full cursor-not-allowed"
                                type="text"
                                name="expoForum"
                                value={editData.expoForum || ''}
                                disabled
                            />
                            {errors.expoForum && <span className="text-red-600 text-sm">{errors.expoForum}</span>}
                        </div>
                        {/* Region */}
                        <div>
                            <label className="block mb-1 text-blue-900 font-semibold">Region</label>
                            <input
                                className="bg-blue-50 text-blue-900 p-3 rounded-lg border border-blue-200 w-full"
                                type="text"
                                name="hostPlace"
                                value={editData.hostPlace || ''}
                                onChange={handleChange}
                            />
                            {errors.hostPlace && <span className="text-red-600 text-sm">{errors.hostPlace}</span>}
                        </div>
                        {/* Venue */}
                        <div className="md:col-span-2">
                            <label className="block mb-1 text-blue-900 font-semibold">Venue Name</label>
                            <input
                                className="bg-blue-50 text-blue-900 p-3 rounded-lg border border-blue-200 w-full"
                                type="text"
                                name="venue"
                                value={editData.venue || ''}
                                onChange={handleChange}
                            />
                            {errors.venue && <span className="text-red-600 text-sm">{errors.venue}</span>}
                        </div>
                        {/* Start Date */}
                        <div>
                            <label className="block mb-1 text-blue-900 font-semibold">Event Start Date</label>
                            <input
                                className="bg-blue-50 text-blue-900 p-3 rounded-lg border border-blue-200 w-full"
                                type="date"
                                name="eventStartDate"
                                value={editData.eventStartDate ? editData.eventStartDate.slice(0,10) : ''}
                                min={minEventDateStr}
                                onChange={handleChange}
                            />
                            {errors.eventStartDate && <span className="text-red-600 text-sm">{errors.eventStartDate}</span>}
                        </div>
                        {/* End Date */}
                        <div>
                            <label className="block mb-1 text-blue-900 font-semibold">Event End Date</label>
                            <input
                                className="bg-blue-50 text-blue-900 p-3 rounded-lg border border-blue-200 w-full"
                                type="date"
                                name="eventCloseDate"
                                value={editData.eventCloseDate ? editData.eventCloseDate.slice(0,10) : ''}
                                min={editData.eventStartDate ? editData.eventStartDate.slice(0,10) : minEventDateStr}
                                onChange={handleChange}
                            />
                            {errors.eventCloseDate && <span className="text-red-600 text-sm">{errors.eventCloseDate}</span>}
                        </div>
                        {/* Start Time */}
                        <div>
                            <label className="block mb-1 text-blue-900 font-semibold">Event Start Time</label>
                            <input
                                className="bg-blue-50 text-blue-900 p-3 rounded-lg border border-blue-200 w-full"
                                type="time"
                                name="eventStartTime"
                                value={editData.eventStartTime || ''}
                                onChange={handleChange}
                            />
                            {errors.eventStartTime && <span className="text-red-600 text-sm">{errors.eventStartTime}</span>}
                        </div>
                        {/* End Time */}
                        <div>
                            <label className="block mb-1 text-blue-900 font-semibold">Event End Time</label>
                            <input
                                className="bg-blue-50 text-blue-900 p-3 rounded-lg border border-blue-200 w-full"
                                type="time"
                                name="eventEndTime"
                                value={editData.eventEndTime || ''}
                                onChange={handleChange}
                            />
                            {errors.eventEndTime && <span className="text-red-600 text-sm">{errors.eventEndTime}</span>}
                        </div>
                    </div>
                    {saveError && <Typography color="red" className="mt-4">{saveError}</Typography>}
                    {/* Action buttons */}
                    <div className="flex gap-4 mt-8">
                        <Button color="blue" onClick={handleSave} disabled={saving || !isDirty}>{saving ? "Saving..." : "Save Changes"}</Button>
                        <Button color="red" onClick={() => setOpenDialog(true)} disabled={deleting} className="bg-red-600 hover:bg-red-700 text-white font-bold">
                            {deleting ? "Cancelling..." : "Cancel Event"}
                        </Button>
                    </div>
                </div>
            </div>
            {/* Confirmation Dialog */}
            <Dialog open={openDialog} handler={setOpenDialog} size="xs">
                <DialogHeader className="text-red-700">Cancel Event</DialogHeader>
                <DialogBody>
                    <Typography color="red" className="mb-4 font-semibold">Are you sure you want to cancel this event? This action cannot be undone.</Typography>
                </DialogBody>
                <DialogFooter className="flex gap-4">
                    <Button variant="text" color="blue-gray" onClick={() => setOpenDialog(false)} disabled={deleting}>
                        No, Keep Event
                    </Button>
                    <Button color="red" onClick={handleDelete} disabled={deleting} className="bg-red-600 hover:bg-red-700 text-white font-bold">
                        {deleting ? "Cancelling..." : "Yes, Cancel Event"}
                    </Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}

// To use toast notifications, ensure <ToastContainer /> is rendered in your App.jsx or root component.
