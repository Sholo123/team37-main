import React, { useState, useEffect } from "react";
import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Select,
    Option,
} from "@material-tailwind/react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts";

const EventProjectsStats = () => {
    const [projects, setProjects] = useState([]);
    const [filteredProjects, setFilteredProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        category: "all",
    status: "all",
    badge: "all",
    ethicalStatus: "all",
    event: "all",
    eventtype:"all"
    });

    // Color schemes for the charts
    const badgeColors = ["#FFD700", "#C0C0C0", "#CD7F32", "#3B82F6"]; // Gold, Silver, Bronze, Certificate
    const statusColors = ["#EF4444", "#F59E0B", "#10B981"]; // Not Judged (red), In Progress (amber), Completed (green)
    const categoryColors = ["#3B82F6", "#6366F1", "#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#0EA5E9", "#84CC16"];
    const ethicalColors = ["#F59E0B", "#10B981", "#EF4444"]; // Pending, Approved, Rejected

    useEffect(() => {
        fetchProjects();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [projects, filters]);

    const fetchProjects = async () => {
        try {
            setLoading(true);
           
            const response = await fetch('/api/projects/');
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                setProjects(data || []);
            } else {
                console.error("Failed to fetch projects");
                // Fallback with sample data for demonstration/test data
                setSampleData();
            }
        } catch (error) {
            console.error("Error fetching projects:", error);
            setSampleData();
        } finally {
            setLoading(false);
        }
    };

    // Sample data for demonstration 
    const setSampleData = () => {
        const sampleProjects = Array.from({ length: 150 }, (_, i) => ({
            projectid: i + 1,
            projectname: `Project ${i + 1}`,
            category: ['agricultural sciences', 'biological sciences', 'chemistry', 'computer science', 'earth sciences', 'engineering', 'mathematics', 'physics'][Math.floor(Math.random() * 8)],
            badge: ['Gold', 'Silver', 'Bronze', 'Certificate', 'None'][Math.floor(Math.random() * 5)],
            status: ['Not Judged', 'In Progress', 'Completed'][Math.floor(Math.random() * 3)],
            ethicalstatus: ['Pending', 'Approved', 'Rejected'][Math.floor(Math.random() * 3)],
            standnumber: 100 + i,
            timeregistered: `${String(Math.floor(Math.random() * 12)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
            eventid: 41,
            learnerid: 800 + i,
            schoolid: 30 + Math.floor(Math.random() * 10)
        }));
        setProjects(sampleProjects);
    };

    const applyFilters = () => {
    let filtered = [...projects];

    if (filters.category !== "all") {
        filtered = filtered.filter(project => 
            project.category?.toLowerCase() === filters.category.toLowerCase()
        );
    }

    if (filters.status !== "all") {
        filtered = filtered.filter(project => 
            project.status?.toLowerCase() === filters.status.toLowerCase()
        );
    }

    if (filters.badge !== "all") {
        filtered = filtered.filter(project => 
            project.badge?.toLowerCase() === filters.badge.toLowerCase()
        );
    }

    if (filters.ethicalStatus !== "all") {
        filtered = filtered.filter(project => 
            project.ethicalstatus?.toLowerCase() === filters.ethicalStatus.toLowerCase()
        );
    }

    if (filters.event !== "all") {
        filtered = filtered.filter(project => 
            project.eventid?.toString() === filters.event.toString()
        );
    }
     if (filters.eventtype !== "all") {
    filtered = filtered.filter(project => 
        project.event_type?.toLowerCase() === filters.eventtype.toLowerCase()
    );
}
    setFilteredProjects(filtered);
};

    const getBadgeStats = () => {
        const badgeCount = filteredProjects.reduce((acc, project) => {
            const badge = project.badge.toLowerCase() || "none";
            acc[badge] = (acc[badge] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(badgeCount).map(([badge, count]) => ({
            name: badge,
            value: count,
            percentage: ((count / filteredProjects.length) * 100).toFixed(1)
        }));
    };

    const getStatusStats = () => {
        const statusCount = filteredProjects.reduce((acc, project) => {
            const status = project.status || "Unknown";
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(statusCount).map(([status, count]) => ({
            name: status,
            value: count,
            percentage: ((count / filteredProjects.length) * 100).toFixed(1)
        }));
    };

    const getCategoryStats = () => {
        const categoryCount = filteredProjects.reduce((acc, project) => {
            const category = project.category || "Unknown";
            const formattedCategory = category.split(' ').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
            acc[formattedCategory] = (acc[formattedCategory] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(categoryCount)
            .map(([category, count]) => ({
                name: category,
                value: count
            }))
            .sort((a, b) => b.value - a.value);
    };

    const getEthicalStatusStats = () => {
        const ethicalCount = filteredProjects.reduce((acc, project) => {
            const status = project.ethicalstatus || "Unknown";
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(ethicalCount).map(([status, count]) => ({
            name: status,
            value: count,
            percentage: ((count / filteredProjects.length) * 100).toFixed(1)
        }));
    };

    const getRegistrationTimeDistribution = () => {
        const timeSlots = {
            "Morning (06-12)": 0,
            "Afternoon (12-18)": 0,
            "Evening (18-24)": 0,
            "Night (00-06)": 0
        };

        filteredProjects.forEach(project => {
            if (project.timeregistered) {
                const hour = parseInt(project.timeregistered.split(':')[0]);
                if (hour >= 6 && hour < 12) timeSlots["Morning (06-12)"]++;
                else if (hour >= 12 && hour < 18) timeSlots["Afternoon (12-18)"]++;
                else if (hour >= 18 && hour < 24) timeSlots["Evening (18-24)"]++;
                else timeSlots["Night (00-06)"]++;
            }
        });

        return Object.entries(timeSlots).map(([timeSlot, count]) => ({
            name: timeSlot,
            value: count
        }));
    };

    const getUniqueEvents = () => {
    const uniqueEvents = [...new Set(projects.map(project => ({
        id: project.eventid,
        name: project.event_name
    })).filter(event => event.name))]
    .sort((a, b) => a.name.localeCompare(b.name)); // ordering them alphabetical order
    
    return uniqueEvents;
};

const getUniqueEventTypes = () => {
    const uniqueEventTypes = [...new Set(projects.map(project => project.event_type)
        .filter(type => type))]
        .sort((a, b) => a.localeCompare(b)); // ordering them alphabetical order
    
    return uniqueEventTypes;
};
 
    const getCompletionRate = () => {
        const completed = filteredProjects.filter(p => p.status === 'Completed').length;
        const total = filteredProjects.length;
        return total > 0 ? ((completed / total) * 100).toFixed(1) : 0;
    };

    const getAwardRate = () => {
        const awarded = filteredProjects.filter(p => 
            p.badge && p.badge !== 'None' && p.badge !== 'Certificate'
        ).length;
        const total = filteredProjects.length;
        return total > 0 ? ((awarded / total) * 100).toFixed(1) : 0;
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white p-3 border border-blue-200 rounded-lg shadow-lg">
                    <p className="text-blue-800 font-semibold">{`${data.name}: ${data.value}`}</p>
                    {data.percentage && (
                        <p className="text-blue-600">{`${data.percentage}%`}</p>
                    )}
                </div>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-4 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
                    <Typography className="mt-4 text-blue-600">Loading project statistics...</Typography>
                </div>
            </div>
        );
    }

    const badgeData = getBadgeStats();
    const statusData = getStatusStats();
    const categoryData = getCategoryStats();
    const ethicalData = getEthicalStatusStats();
    const timeData = getRegistrationTimeDistribution();

    return (
        <div className="mt-12 mb-8 flex flex-col gap-6">
            {/* Header and Filters */}
            <Card className="bg-white border border-indigo-200 rounded-xl shadow-xl">
                <CardHeader className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-indigo-200 rounded-t-xl">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
                        <Typography variant="h4" className="text-indigo-800 font-bold flex-grow">
                            Event Projects Statistics
                        </Typography>
                        
                        {/* Filters */}
                        <div className="flex flex-wrap gap-4">
                            <div className="w-48">
                                <Select
                                    label="Filter by Event"
                                    value={filters.event}
                                    onChange={(value) => setFilters(prev => ({ ...prev, event: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Events</Option>
                                    {getUniqueEvents().map((event) => (
                                        <Option key={event.id} value={event.id.toString()}>
                                            {event.name}
                                        </Option>
                                    ))}
                                </Select>
                            </div>
                            <div className="w-48">
                                <Select
                                    label="Filter by Event Type"
                                    value={filters.eventtype}
                                    onChange={(value) => setFilters(prev => ({ ...prev, eventtype: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Event Types</Option>
                                    {getUniqueEventTypes().map((eventType) => (
                                        <Option key={eventType} value={eventType}>
                                            {eventType}
                                        </Option>
                                    ))}
                                </Select>
                            </div>


                            <div className="w-48">
                                <Select
                                    label="Filter by Category"
                                    value={filters.category}
                                    onChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Categories</Option>
                                    <Option value="agricultural sciences">Agricultural Sciences</Option>
                                    <Option value="biological sciences">Biological Sciences</Option>
                                    <Option value="chemistry">Chemistry</Option>
                                    <Option value="computer science">Computer Science</Option>
                                    <Option value="earth sciences">Earth Sciences</Option>
                                    <Option value="engineering">Engineering</Option>
                                    <Option value="mathematics">Mathematics</Option>
                                    <Option value="physics">Physics</Option>
                                </Select>
                            </div>
                            
                            <div className="w-48">
                                <Select
                                    label="Filter by Status"
                                    value={filters.status}
                                    onChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Status</Option>
                                    <Option value="not judged">Not Judged</Option>
                                    <Option value="in progress">In Progress</Option>
                                    <Option value="completed">Completed</Option>
                                </Select>
                            </div>
                            
                            <div className="w-48">
                                <Select
                                    label="Filter by Badge"
                                    value={filters.badge}
                                    onChange={(value) => setFilters(prev => ({ ...prev, badge: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Badges</Option>
                                    <Option value="gold">Gold</Option>
                                    <Option value="silver">Silver</Option>
                                    <Option value="bronze">Bronze</Option>
                                    <Option value="certificate">Certificate</Option>
                                    <Option value="none">None</Option>
                                </Select>
                            </div>

                            <div className="w-48">
                                <Select
                                    label="Filter by Ethical Status"
                                    value={filters.ethicalStatus}
                                    onChange={(value) => setFilters(prev => ({ ...prev, ethicalStatus: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Ethical Status</Option>
                                    <Option value="pending">Pending</Option>
                                    <Option value="approved">Approved</Option>
                                    <Option value="rejected">Rejected</Option>
                                </Select>
                            </div>
                        </div>
                    </div>
                    
                   <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white rounded-lg p-4 border border-indigo-300">
                            <Typography className="text-indigo-700 font-semibold">
                                Total Projects: <span className="text-blue-600 font-bold text-lg">{filteredProjects.length}</span>
                            </Typography>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-green-300">
                            <Typography className="text-green-700 font-semibold">
                                Completion Rate: <span className="text-green-600 font-bold text-lg">{getCompletionRate()}%</span>
                            </Typography>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-yellow-300">
                            <Typography className="text-yellow-700 font-semibold">
                                Award Rate: <span className="text-yellow-600 font-bold text-lg">{getAwardRate()}%</span>
                            </Typography>
                        </div>
                        {/* Add event info card */}
                        <div className="bg-white rounded-lg p-4 border border-purple-300">
                            <Typography className="text-purple-700 font-semibold">
                                {filters.event === "all" ? (
                                    <>Events: <span className="text-purple-600 font-bold text-lg">{getUniqueEvents().length}</span></>
                                ) : (
                                    <span className="text-purple-600 font-bold text-sm">
                                        {getUniqueEvents().find(e => e.id.toString() === filters.event)?.name || "Selected Event"}
                                    </span>
                                )}
                            </Typography>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Statistics Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Badge Distribution */}
                <Card className="bg-white border border-blue-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl border-b border-blue-200">
                        <Typography variant="h5" className="text-blue-800 font-bold text-center">
                            Badge Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={badgeData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {badgeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={badgeColors[index % badgeColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Judging Status */}
                <Card className="bg-white border border-indigo-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-t-xl border-b border-indigo-200">
                        <Typography variant="h5" className="text-indigo-800 font-bold text-center">
                            Judging Status
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={statusColors[index % statusColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Category Distribution */}
                <Card className="bg-white border border-blue-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-t-xl border-b border-blue-200">
                        <Typography variant="h5" className="text-blue-800 font-bold text-center">
                            Category Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={categoryData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                                    <XAxis 
                                        dataKey="name" 
                                        angle={-45}
                                        textAnchor="end"
                                        height={100}
                                        tick={{ fontSize: 10, fill: '#4338CA' }}
                                    />
                                    <YAxis tick={{ fontSize: 12, fill: '#4338CA' }} />
                                    <Tooltip 
                                        contentStyle={{ 
                                            backgroundColor: 'white', 
                                            border: '1px solid #C7D2FE',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Ethical Status */}
                <Card className="bg-white border border-indigo-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-t-xl border-b border-indigo-200">
                        <Typography variant="h5" className="text-indigo-800 font-bold text-center">
                            Ethical Review Status
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={ethicalData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {ethicalData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={ethicalColors[index % ethicalColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Registration Time Distribution */}
                <Card className="bg-white border border-purple-200 rounded-xl shadow-lg lg:col-span-2">
                    <CardHeader className="pb-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-t-xl border-b border-purple-200">
                        <Typography variant="h5" className="text-purple-800 font-bold text-center">
                            Registration Time Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={timeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fontSize: 12, fill: '#4338CA' }}
                                    />
                                    <YAxis tick={{ fontSize: 12, fill: '#4338CA' }} />
                                    <Tooltip 
                                        contentStyle={{ 
                                            backgroundColor: 'white', 
                                            border: '1px solid #C7D2FE',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>
            </div>

            {/* Summary Statistics */}
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-indigo-200 rounded-xl shadow-lg">
                <CardBody className="p-6">
                    <Typography variant="h5" className="text-indigo-800 font-bold mb-4 text-center">
                       Project Summary Statistics
                    </Typography>
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                        <div className="bg-gradient-to-br from-yellow-100 to-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                            <Typography className="text-2xl font-bold text-yellow-600">
                                {badgeData.find(b => b.name === 'Gold')?.value || 0}
                            </Typography>
                            <Typography className="text-yellow-800 font-medium">Gold</Typography>
                        </div>
                        <div className="bg-gradient-to-br from-gray-100 to-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                            <Typography className="text-2xl font-bold text-gray-600">
                                {badgeData.find(b => b.name === 'Silver')?.value || 0}
                            </Typography>
                            <Typography className="text-gray-800 font-medium">Silver</Typography>
                        </div>
                        <div className="bg-gradient-to-br from-orange-100 to-orange-50 p-4 rounded-lg border border-orange-200 text-center">
                            <Typography className="text-2xl font-bold text-orange-600">
                                {badgeData.find(b => b.name === 'Bronze')?.value || 0}
                            </Typography>
                            <Typography className="text-orange-800 font-medium">Bronze</Typography>
                        </div>
                        <div className="bg-gradient-to-br from-blue-100 to-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                            <Typography className="text-2xl font-bold text-blue-600">
                                {badgeData.find(b => b.name === 'Certificate')?.value || 0}
                            </Typography>
                            <Typography className="text-blue-800 font-medium">Certificates</Typography>
                        </div>
                        <div className="bg-gradient-to-br from-green-100 to-green-50 p-4 rounded-lg border border-green-200 text-center">
                            <Typography className="text-2xl font-bold text-green-600">
                                {statusData.find(s => s.name === 'Completed')?.value || 0}
                            </Typography>
                            <Typography className="text-green-800 font-medium">Completed</Typography>
                        </div>
                        <div className="bg-gradient-to-br from-red-100 to-red-50 p-4 rounded-lg border border-red-200 text-center">
                            <Typography className="text-2xl font-bold text-red-600">
                                {statusData.find(s => s.name === 'Not Judged')?.value || 0}
                            </Typography>
                            <Typography className="text-red-800 font-medium">Not Judged</Typography>
                        </div>
                    </div>
                </CardBody>
            </Card>
        </div>
    );
};

export default EventProjectsStats;