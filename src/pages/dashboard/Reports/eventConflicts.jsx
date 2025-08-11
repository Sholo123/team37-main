import React, { useState, useEffect } from "react";
import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Select,
    Option,
} from "@material-tailwind/react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, ScatterChart, Scatter } from "recharts";

const ConflictMarksReport = () => {
    const [conflicts, setConflicts] = useState([]);
    const [filteredConflicts, setFilteredConflicts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        status: "all",
        category: "all",
        judge: "all",
        markDifference: "all", // all, low (it will be <10), medium (10-20), high (it will be >20)
        meetRequested: "all",
        event:"all",
        eventtype:"all"
    });

    // Color schemes for charts
    const statusColors = ["#EF4444", "#F59E0B", "#10B981", "#6366F1"]; // Pending, In Review, Resolved, Escalated
    const categoryColors = ["#3B82F6", "#6366F1", "#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#0EA5E9", "#84CC16"];
    const markDifferenceColors = ["#10B981", "#F59E0B", "#EF4444"]; // Low, Medium, High

    useEffect(() => {
        fetchConflicts();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [conflicts, filters]);

    const fetchConflicts = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/conflicts/getAll');
            if (response.ok) {
                const data = await response.json();
                console.log(data.conflicts);
                setConflicts(data.conflicts || []);
            } else {
                console.error("Failed to fetch conflicts");
                setSampleData();
            }
        } catch (error) {
            console.error("Error fetching conflicts:", error);
            setSampleData();
        } finally {
            setLoading(false);
        }
    };

    // Sample data for demonstration/ test data
    const setSampleData = () => {
        const sampleConflicts = Array.from({ length: 85 }, (_, i) => ({
            conflictid: i + 1,
            projectid: 100 + i,
            projectname: `Project ${String.fromCharCode(65 + (i % 26))}${Math.floor(i/26) + 1}`,
            project_category: ['Agricultural Sciences', 'Biological Sciences', 'Chemistry', 'Computer Science', 'Earth Sciences', 'Engineering', 'Mathematics', 'Physics'][Math.floor(Math.random() * 8)],
            status: ['Pending', 'In Review', 'Resolved', 'Escalated'][Math.floor(Math.random() * 4)],
            judge1mark: Math.floor(Math.random() * 100) + 1,
            judge2mark: Math.floor(Math.random() * 100) + 1,
            agreedmark: Math.floor(Math.random() * 100) + 1,
            meetrequested: Math.random() > 0.7,
            judge1_firstname: ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emma', 'Robert', 'Lisa'][Math.floor(Math.random() * 8)],
            judge1_lastname: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'][Math.floor(Math.random() * 8)],
            judge2_firstname: ['Alice', 'Bob', 'Carol', 'Daniel', 'Eve', 'Frank', 'Grace', 'Henry'][Math.floor(Math.random() * 8)],
            judge2_lastname: ['Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris'][Math.floor(Math.random() * 8)],
            judge1_email: `judge${i * 2}@example.com`,
            judge2_email: `judge${i * 2 + 1}@example.com`,
            updatedat: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
        }));
        
        // Calculating mark differences and add to sample data
        sampleConflicts.forEach(conflict => {
            conflict.markDifference = Math.abs(conflict.judge1mark - conflict.judge2mark);
            conflict.judge1_name = `${conflict.judge1_firstname} ${conflict.judge1_lastname}`;
            conflict.judge2_name = `${conflict.judge2_firstname} ${conflict.judge2_lastname}`;
        });
        
        setConflicts(sampleConflicts);
    };

    const applyFilters = () => {
        let filtered = [...conflicts];

        if (filters.status !== "all") {
            filtered = filtered.filter(conflict => 
                conflict.status?.toLowerCase() === filters.status.toLowerCase()
            );
        }

        if (filters.category !== "all") {
            filtered = filtered.filter(conflict => 
                conflict.project_category?.toLowerCase() === filters.category.toLowerCase()
            );
        }

        if (filters.judge !== "all") {
            filtered = filtered.filter(conflict => 
                conflict.judge1_name?.toLowerCase().includes(filters.judge.toLowerCase()) ||
                conflict.judge2_name?.toLowerCase().includes(filters.judge.toLowerCase())
            );
        }

        if (filters.markDifference !== "all") {
            filtered = filtered.filter(conflict => {
                const diff = Math.abs(conflict.judge1mark - conflict.judge2mark);
                switch(filters.markDifference) {
                    case "low": return diff < 10;
                    case "medium": return diff >= 10 && diff <= 20;
                    case "high": return diff > 20;
                    default: return true;
                }
            });
        }

        if (filters.meetRequested !== "all") {
            const meetRequested = filters.meetRequested === "true";
            filtered = filtered.filter(conflict => 
                Boolean(conflict.meetrequested) === meetRequested
            );
        }
        if (filters.event !== "all") {
        filtered = filtered.filter(conflict => 
            conflict.eventid?.toString() === filters.event.toString()
        );
    }
     if (filters.eventtype !== "all") {
    filtered = filtered.filter(conflict => 
        conflict.event_type?.toLowerCase() === filters.eventtype.toLowerCase()
    );
     }
        setFilteredConflicts(filtered);
    };

    const getStatusStats = () => {
        const statusCount = filteredConflicts.reduce((acc, conflict) => {
            const status = conflict.status || "Unknown";
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(statusCount).map(([status, count]) => ({
            name: status,
            value: count,
            percentage: ((count / filteredConflicts.length) * 100).toFixed(1)
        }));
    };

    const getMarkDifferenceStats = () => {
        const categories = { "Low (0-9)": 0, "Medium (10-20)": 0, "High (21+)": 0 };
        
        filteredConflicts.forEach(conflict => {
            const diff = Math.abs(conflict.judge1mark - conflict.judge2mark);
            if (diff < 10) categories["Low (0-9)"]++;
            else if (diff <= 20) categories["Medium (10-20)"]++;
            else categories["High (21+)"]++;
        });

        return Object.entries(categories).map(([range, count]) => ({
            name: range,
            value: count,
            percentage: ((count / filteredConflicts.length) * 100).toFixed(1)
        }));
    };

    const getCategoryStats = () => {
        const categoryCount = filteredConflicts.reduce((acc, conflict) => {
            const category = conflict.project_category || "Unknown";
            acc[category] = (acc[category] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(categoryCount)
            .map(([category, count]) => ({
                name: category,
                value: count
            }))
            .sort((a, b) => b.value - a.value);
    };

       const getUniqueEvents = () => {
    const uniqueEvents = [...new Set(conflicts.map(conflict => ({
        id: conflict.eventid,
        name: conflict.event_name
    })).filter(event => event.name))]
    .sort((a, b) => a.name.localeCompare(b.name)); // ordering them alphabetical order
    
    return uniqueEvents;
};

const getUniqueEventTypes = () => {
    const uniqueEventTypes = [...new Set(conflicts.map(conflict => conflict.event_type)
        .filter(type => type))]
        .sort((a, b) => a.localeCompare(b)); // ordering them alphabetical order
    
    return uniqueEventTypes;
};

    const getJudgeConflictStats = () => {
        const judgeCount = {};
        
        filteredConflicts.forEach(conflict => {
            const judge1 = conflict.judge1_name || "Unknown Judge";
            const judge2 = conflict.judge2_name || "Unknown Judge";
            
            judgeCount[judge1] = (judgeCount[judge1] || 0) + 1;
            judgeCount[judge2] = (judgeCount[judge2] || 0) + 1;
        });

        return Object.entries(judgeCount)
            .map(([judge, count]) => ({
                name: judge,
                value: count
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10); // The Top 10 judges with most conflicts
    };

    const getMarkComparisonData = () => {
        return filteredConflicts.map((conflict, index) => ({
            id: index + 1,
            judge1mark: conflict.judge1mark,
            judge2mark: conflict.judge2mark,
            agreedmark: conflict.agreedmark,
            difference: Math.abs(conflict.judge1mark - conflict.judge2mark),
            projectname: conflict.projectname
        }));
    };

    const getAverageStats = () => {
        if (filteredConflicts.length === 0) return { avgDiff: 0, avgJ1: 0, avgJ2: 0, avgAgreed: 0 };
        
        const totalDiff = filteredConflicts.reduce((sum, c) => sum + Math.abs(c.judge1mark - c.judge2mark), 0);
        const totalJ1 = filteredConflicts.reduce((sum, c) => sum + (c.judge1mark || 0), 0);
        const totalJ2 = filteredConflicts.reduce((sum, c) => sum + (c.judge2mark || 0), 0);
        const totalAgreed = filteredConflicts.reduce((sum, c) => sum + (c.agreedmark || 0), 0);
        
        return {
            avgDiff: (totalDiff / filteredConflicts.length).toFixed(1),
            avgJ1: (totalJ1 / filteredConflicts.length).toFixed(1),
            avgJ2: (totalJ2 / filteredConflicts.length).toFixed(1),
            avgAgreed: (totalAgreed / filteredConflicts.length).toFixed(1)
        };
    };

    const getResolutionRate = () => {
        const resolved = filteredConflicts.filter(c => c.status === 'Resolved').length;
        const total = filteredConflicts.length;
        return total > 0 ? ((resolved / total) * 100).toFixed(1) : 0;
    };

    const getMeetingRequestRate = () => {
        const meetingsRequested = filteredConflicts.filter(c => c.meetrequested).length;
        const total = filteredConflicts.length;
        return total > 0 ? ((meetingsRequested / total) * 100).toFixed(1) : 0;
    };

    const getAllJudges = () => {
        const judges = new Set();
        conflicts.forEach(conflict => {
            if (conflict.judge1_name) judges.add(conflict.judge1_name);
            if (conflict.judge2_name) judges.add(conflict.judge2_name);
        });
        return Array.from(judges).sort();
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
                    <Typography className="mt-4 text-blue-600">Loading conflict statistics...</Typography>
                </div>
            </div>
        );
    }

    const statusData = getStatusStats();
    const markDifferenceData = getMarkDifferenceStats();
    const categoryData = getCategoryStats();
    const judgeData = getJudgeConflictStats();
    const markComparisonData = getMarkComparisonData();
    const averageStats = getAverageStats();

    return (
        <div className="mt-12 mb-8 flex flex-col gap-6">
            {/* Header and Filters */}
            <Card className="bg-white border border-indigo-200 rounded-xl shadow-xl">
                <CardHeader className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-indigo-200 rounded-t-xl">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
                        <Typography variant="h4" className="text-indigo-800 font-bold flex-grow">
                            Conflict Marks Report Dashboard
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
                                    label="Filter by Status"
                                    value={filters.status}
                                    onChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Status</Option>
                                    <Option value="pending">Pending</Option>
                                    <Option value="in review">In Review</Option>
                                    <Option value="resolved">Resolved</Option>
                                    <Option value="escalated">Escalated</Option>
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
                                    label="Mark Difference"
                                    value={filters.markDifference}
                                    onChange={(value) => setFilters(prev => ({ ...prev, markDifference: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Differences</Option>
                                    <Option value="low">Low (0-9)</Option>
                                    <Option value="medium">Medium (10-20)</Option>
                                    <Option value="high">High (21+)</Option>
                                </Select>
                            </div>

                            <div className="w-48">
                                <Select
                                    label="Meeting Requested"
                                    value={filters.meetRequested}
                                    onChange={(value) => setFilters(prev => ({ ...prev, meetRequested: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All</Option>
                                    <Option value="true">Yes</Option>
                                    <Option value="false">No</Option>
                                </Select>
                            </div>

                            <div className="w-64">
                                <Select
                                    label="Filter by Judge"
                                    value={filters.judge}
                                    onChange={(value) => setFilters(prev => ({ ...prev, judge: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Judges</Option>
                                    {getAllJudges().map(judge => (
                                        <Option key={judge} value={judge}>{judge}</Option>
                                    ))}
                                </Select>
                            </div>
                        </div>
                    </div>
                    
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white rounded-lg p-4 border border-indigo-300">
                            <Typography className="text-indigo-700 font-semibold">
                                Total Conflicts: <span className="text-blue-600 font-bold text-lg">{filteredConflicts.length}</span>
                            </Typography>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-green-300">
                            <Typography className="text-green-700 font-semibold">
                                Resolution Rate: <span className="text-green-600 font-bold text-lg">{getResolutionRate()}%</span>
                            </Typography>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-yellow-300">
                            <Typography className="text-yellow-700 font-semibold">
                                Meeting Requests: <span className="text-yellow-600 font-bold text-lg">{getMeetingRequestRate()}%</span>
                            </Typography>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-red-300">
                            <Typography className="text-red-700 font-semibold">
                                Avg Mark Difference: <span className="text-red-600 font-bold text-lg">{averageStats.avgDiff}</span>
                            </Typography>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Statistics Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Conflict Status Distribution */}
                <Card className="bg-white border border-blue-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl border-b border-blue-200">
                        <Typography variant="h5" className="text-blue-800 font-bold text-center">
                            Conflict Status Distribution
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

                {/* Mark Difference Distribution */}
                <Card className="bg-white border border-indigo-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-t-xl border-b border-indigo-200">
                        <Typography variant="h5" className="text-indigo-800 font-bold text-center">
                            Mark Difference Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={markDifferenceData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {markDifferenceData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={markDifferenceColors[index % markDifferenceColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Category-wise Conflicts */}
                <Card className="bg-white border border-blue-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-t-xl border-b border-blue-200">
                        <Typography variant="h5" className="text-blue-800 font-bold text-center">
                            Conflicts by Category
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

                {/* Top Judges in Conflicts */}
                <Card className="bg-white border border-red-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-t-xl border-b border-red-200">
                        <Typography variant="h5" className="text-red-800 font-bold text-center">
                            Top Judges in Conflicts
                        </Typography>
                        <Typography variant="small" className="text-red-600 text-center mt-1">
                            Consider avoiding these pairings
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={judgeData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#FEE2E2" />
                                    <XAxis 
                                        dataKey="name" 
                                        angle={-45}
                                        textAnchor="end"
                                        height={100}
                                        tick={{ fontSize: 9, fill: '#7F1D1D' }}
                                    />
                                    <YAxis tick={{ fontSize: 12, fill: '#7F1D1D' }} />
                                    <Tooltip 
                                        contentStyle={{ 
                                            backgroundColor: 'white', 
                                            border: '1px solid #FECACA',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#EF4444" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Mark Comparison the Scatter Plot */}
                <Card className="bg-white border border-purple-200 rounded-xl shadow-lg lg:col-span-2">
                    <CardHeader className="pb-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-t-xl border-b border-purple-200">
                        <Typography variant="h5" className="text-purple-800 font-bold text-center">
                            Judge Mark Comparison (Judge 1 vs Judge 2)
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                                    <XAxis 
                                        type="number" 
                                        dataKey="judge1mark" 
                                        name="Judge 1 Mark"
                                        tick={{ fontSize: 12, fill: '#4338CA' }}
                                        domain={[0, 100]}
                                    />
                                    <YAxis 
                                        type="number" 
                                        dataKey="judge2mark" 
                                        name="Judge 2 Mark"
                                        tick={{ fontSize: 12, fill: '#4338CA' }}
                                        domain={[0, 100]}
                                    />
                                    <Tooltip 
                                        cursor={{ strokeDasharray: '3 3' }}
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                return (
                                                    <div className="bg-white p-3 border border-purple-200 rounded-lg shadow-lg">
                                                        <p className="text-purple-800 font-semibold">{data.projectname}</p>
                                                        <p className="text-purple-600">Judge 1: {data.judge1mark}</p>
                                                        <p className="text-purple-600">Judge 2: {data.judge2mark}</p>
                                                        <p className="text-purple-600">Difference: {data.difference}</p>
                                                        <p className="text-purple-600">Agreed: {data.agreedmark}</p>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Scatter name="Mark Comparison" data={markComparisonData} fill="#8B5CF6" />
                                    {/* Perfect agreement line */}
                                    <Line 
                                        type="linear" 
                                        dataKey="judge1mark" 
                                        stroke="#10B981" 
                                        strokeDasharray="5 5"
                                        strokeWidth={2}
                                    />
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>
            </div>

            {/* Summary Statistics */}
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-indigo-200 rounded-xl shadow-lg">
                <CardBody className="p-6">
                    <Typography variant="h5" className="text-indigo-800 font-bold mb-4 text-center">
                        Conflict Summary Statistics
                    </Typography>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-gradient-to-br from-blue-100 to-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                            <Typography className="text-2xl font-bold text-blue-600">
                                {averageStats.avgJ1}
                            </Typography>
                            <Typography className="text-blue-800 font-medium">Avg Judge 1 Mark</Typography>
                        </div>
                        <div className="bg-gradient-to-br from-purple-100 to-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                            <Typography className="text-2xl font-bold text-purple-600">
                                {averageStats.avgJ2}
                            </Typography>
                            <Typography className="text-purple-800 font-medium">Avg Judge 2 Mark</Typography>
                        </div>
                        <div className="bg-gradient-to-br from-green-100 to-green-50 p-4 rounded-lg border border-green-200 text-center">
                            <Typography className="text-2xl font-bold text-green-600">
                                {averageStats.avgAgreed}
                            </Typography>
                            <Typography className="text-green-800 font-medium">Avg Agreed Mark</Typography>
                        </div>
                        <div className="bg-gradient-to-br from-red-100 to-red-50 p-4 rounded-lg border border-red-200 text-center">
                            <Typography className="text-2xl font-bold text-red-600">
                                {averageStats.avgDiff}
                            </Typography>
                            <Typography className="text-red-800 font-medium">Avg Difference</Typography>
                            </div>
                    </div>
                </CardBody>
            </Card>
        </div>
    );
};

export default ConflictMarksReport;