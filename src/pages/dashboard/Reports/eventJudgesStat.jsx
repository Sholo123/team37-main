import React, { useState, useEffect } from "react";
import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Select,
    Option,
} from "@material-tailwind/react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, ScatterChart, Scatter, AreaChart, Area } from "recharts";

const JudgeStats = () => {
    const [judges, setJudges] = useState([]);
    const [filteredJudges, setFilteredJudges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        qualification: "all",
        gender: "all",
        race: "all",
        yearsjudged: "all", // all, novice (0-2), experienced (3-7), veteran (8+)
        timesjudged: "all", // all, low (0-10), medium (11-30), high (31+)
        category: "all",
        event: "all",
        eventtype: "all",
        region: "all"
    });

    // Color schemes for the  charts
    const qualificationColors = ["#3B82F6", "#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#EF4444"];
    const genderColors = ["#3B82F6", "#EC4899", "#6B7280"];
    const raceColors = ["#8B5CF6", "#F59E0B", "#10B981", "#EF4444", "#6366F1", "#84CC16"];
    const experienceColors = ["#10B981", "#F59E0B", "#EF4444"];
    const categoryColors = ["#3B82F6", "#6366F1", "#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#0EA5E9", "#84CC16"];

    useEffect(() => {
        fetchJudges();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [judges, filters]);

    const fetchJudges = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/getAllJudges');
            if (response.ok) {
                const data = await response.json();
                console.log(data.judges);
                setJudges(data.judges || []);
            } else {
                console.error("Failed to fetch judges");
                setSampleData();
            }
        } catch (error) {
            console.error("Error fetching judges:", error);
            setSampleData();
        } finally {
            setLoading(false);
        }
    };

    // Sample data for demonstration / test data
    const setSampleData = () => {
        const qualifications = ['PhD', 'Masters', 'Honours', 'Bachelors', 'Professional', 'Diploma'];
        const genders = ['Male', 'Female', 'Other'];
        const races = ['African', 'White', 'Coloured', 'Indian', 'Asian', 'Other'];
        const categories = ['Agricultural Sciences', 'Biological Sciences', 'Chemistry', 'Computer Science', 'Earth Sciences', 'Engineering', 'Mathematics', 'Physics'];
        const eventTypes = ['Regional', 'Provincial', 'National', 'International'];
        const regions = ['Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Free State', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape'];
        
        const sampleJudges = Array.from({ length: 150 }, (_, i) => ({
            userid: i + 1,
            firstname: ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emma', 'Robert', 'Lisa', 'Peter', 'Mary'][Math.floor(Math.random() * 10)],
            lastname: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Moore'][Math.floor(Math.random() * 10)],
            gender: genders[Math.floor(Math.random() * genders.length)],
            race: races[Math.floor(Math.random() * races.length)],
            qualification: qualifications[Math.floor(Math.random() * qualifications.length)],
            yearsjudged: Math.floor(Math.random() * 15) + 1,
            timesjudged: Math.floor(Math.random() * 50) + 1,
            firstcategory: categories[Math.floor(Math.random() * categories.length)],
            secondcategory: Math.random() > 0.3 ? categories[Math.floor(Math.random() * categories.length)] : null,
            eventid: Math.floor(Math.random() * 20) + 1,
            event_name: `Event ${Math.floor(Math.random() * 20) + 1}`,
            event_type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
            event_region: regions[Math.floor(Math.random() * regions.length)],
            event_status: ['Active', 'Completed', 'Upcoming'][Math.floor(Math.random() * 3)],
            venue: `Venue ${Math.floor(Math.random() * 15) + 1}`
        }));
        
        setJudges(sampleJudges);
    };

    const applyFilters = () => {
        let filtered = [...judges];

        if (filters.qualification !== "all") {
            filtered = filtered.filter(judge => 
                judge.qualification?.toLowerCase() === filters.qualification.toLowerCase()
            );
        }

        if (filters.gender !== "all") {
            filtered = filtered.filter(judge => 
                judge.gender?.toLowerCase() === filters.gender.toLowerCase()
            );
        }

        if (filters.race !== "all") {
            filtered = filtered.filter(judge => 
                judge.race?.toLowerCase() === filters.race.toLowerCase()
            );
        }

        if (filters.yearsjudged !== "all") {
            filtered = filtered.filter(judge => {
                const years = judge.yearsjudged || 0;
                switch(filters.yearsjudged) {
                    case "novice": return years <= 2;
                    case "experienced": return years >= 3 && years <= 7;
                    case "veteran": return years >= 8;
                    default: return true;
                }
            });
        }

        if (filters.timesjudged !== "all") {
            filtered = filtered.filter(judge => {
                const times = judge.timesjudged || 0;
                switch(filters.timesjudged) {
                    case "low": return times <= 10;
                    case "medium": return times >= 11 && times <= 30;
                    case "high": return times >= 31;
                    default: return true;
                }
            });
        }

        if (filters.category !== "all") {
            filtered = filtered.filter(judge => 
                judge.firstcategory?.toLowerCase() === filters.category.toLowerCase() ||
                judge.secondcategory?.toLowerCase() === filters.category.toLowerCase()
            );
        }

        if (filters.event !== "all") {
            filtered = filtered.filter(judge => 
                judge.eventid?.toString() === filters.event.toString()
            );
        }

        if (filters.eventtype !== "all") {
            filtered = filtered.filter(judge => 
                judge.event_type?.toLowerCase() === filters.eventtype.toLowerCase()
            );
        }

        if (filters.region !== "all") {
            filtered = filtered.filter(judge => 
                judge.event_region?.toLowerCase() === filters.region.toLowerCase()
            );
        }

        setFilteredJudges(filtered);
    };

    const getQualificationStats = () => {
        const qualCount = filteredJudges.reduce((acc, judge) => {
            const qual = judge.qualification || "Unknown";
            acc[qual] = (acc[qual] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(qualCount).map(([qual, count]) => ({
            name: qual,
            value: count,
            percentage: ((count / filteredJudges.length) * 100).toFixed(1)
        }));
    };

    const getGenderStats = () => {
        const genderCount = filteredJudges.reduce((acc, judge) => {
            const gender = judge.gender || "Unknown";
            acc[gender] = (acc[gender] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(genderCount).map(([gender, count]) => ({
            name: gender,
            value: count,
            percentage: ((count / filteredJudges.length) * 100).toFixed(1)
        }));
    };

    const getRaceStats = () => {
        const raceCount = filteredJudges.reduce((acc, judge) => {
            const race = judge.race || "Unknown";
            acc[race] = (acc[race] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(raceCount).map(([race, count]) => ({
            name: race,
            value: count,
            percentage: ((count / filteredJudges.length) * 100).toFixed(1)
        }));
    };

    const getExperienceStats = () => {
        const categories = { "Novice (0-2 years)": 0, "Experienced (3-7 years)": 0, "Veteran (8+ years)": 0 };
        
        filteredJudges.forEach(judge => {
            const years = judge.yearsjudged || 0;
            if (years <= 2) categories["Novice (0-2 years)"]++;
            else if (years <= 7) categories["Experienced (3-7 years)"]++;
            else categories["Veteran (8+ years)"]++;
        });

        return Object.entries(categories).map(([range, count]) => ({
            name: range,
            value: count,
            percentage: ((count / filteredJudges.length) * 100).toFixed(1)
        }));
    };

    const getTimesJudgedStats = () => {
        const categories = { "Low (1-10)": 0, "Medium (11-30)": 0, "High (31+)": 0 };
        
        filteredJudges.forEach(judge => {
            const times = judge.timesjudged || 0;
            if (times <= 10) categories["Low (1-10)"]++;
            else if (times <= 30) categories["Medium (11-30)"]++;
            else categories["High (31+)"]++;
        });

        return Object.entries(categories).map(([range, count]) => ({
            name: range,
            value: count,
            percentage: ((count / filteredJudges.length) * 100).toFixed(1)
        }));
    };

    const getCategoryStats = () => {
        const categoryCount = {};
        
        filteredJudges.forEach(judge => {
            if (judge.firstcategory) {
                categoryCount[judge.firstcategory] = (categoryCount[judge.firstcategory] || 0) + 1;
            }
            if (judge.secondcategory) {
                categoryCount[judge.secondcategory] = (categoryCount[judge.secondcategory] || 0) + 1;
            }
        });

        return Object.entries(categoryCount)
            .map(([category, count]) => ({
                name: category,
                value: count
            }))
            .sort((a, b) => b.value - a.value);
    };

    const getEventTypeStats = () => {
        const eventTypeCount = filteredJudges.reduce((acc, judge) => {
            const eventType = judge.event_type || "Unknown";
            acc[eventType] = (acc[eventType] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(eventTypeCount).map(([eventType, count]) => ({
            name: eventType,
            value: count
        }));
    };

    const getRegionStats = () => {
        const regionCount = filteredJudges.reduce((acc, judge) => {
            const region = judge.event_region || "Unknown";
            acc[region] = (acc[region] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(regionCount)
            .map(([region, count]) => ({
                name: region,
                value: count
            }))
            .sort((a, b) => b.value - a.value);
    };

    const getExperienceVsTimesData = () => {
        return filteredJudges.map((judge, index) => ({
            id: index + 1,
            yearsjudged: judge.yearsjudged || 0,
            timesjudged: judge.timesjudged || 0,
            name: `${judge.firstname} ${judge.lastname}`,
            qualification: judge.qualification
        }));
    };

    const getUniqueEvents = () => {
        const uniqueEvents = [...new Set(judges.map(judge => ({
            id: judge.eventid,
            name: judge.event_name
        })).filter(event => event.name))]
        .sort((a, b) => a.name.localeCompare(b.name));
        
        return uniqueEvents;
    };

    const getUniqueEventTypes = () => {
        const uniqueEventTypes = [...new Set(judges.map(judge => judge.event_type)
            .filter(type => type))]
            .sort((a, b) => a.localeCompare(b));
        
        return uniqueEventTypes;
    };

    const getUniqueRegions = () => {
        const uniqueRegions = [...new Set(judges.map(judge => judge.event_region)
            .filter(region => region))]
            .sort((a, b) => a.localeCompare(b));
        
        return uniqueRegions;
    };

    const getUniqueQualifications = () => {
        const uniqueQuals = [...new Set(judges.map(judge => judge.qualification)
            .filter(qual => qual))]
            .sort((a, b) => a.localeCompare(b));
        
        return uniqueQuals;
    };

    const getUniqueCategories = () => {
        const categories = new Set();
        judges.forEach(judge => {
            if (judge.firstcategory) categories.add(judge.firstcategory);
            if (judge.secondcategory) categories.add(judge.secondcategory);
        });
        return Array.from(categories).sort();
    };

    const getAverageStats = () => {
        if (filteredJudges.length === 0) return { avgYears: 0, avgTimes: 0 };
        
        const totalYears = filteredJudges.reduce((sum, j) => sum + (j.yearsjudged || 0), 0);
        const totalTimes = filteredJudges.reduce((sum, j) => sum + (j.timesjudged || 0), 0);
        
        return {
            avgYears: (totalYears / filteredJudges.length).toFixed(1),
            avgTimes: (totalTimes / filteredJudges.length).toFixed(1)
        };
    };

    const getMostExperiencedJudges = () => {
        return [...filteredJudges]
            .sort((a, b) => (b.yearsjudged || 0) - (a.yearsjudged || 0))
            .slice(0, 10)
            .map(judge => ({
                name: `${judge.firstname} ${judge.lastname}`,
                years: judge.yearsjudged || 0,
                times: judge.timesjudged || 0,
                qualification: judge.qualification
            }));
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
                    <Typography className="mt-4 text-blue-600">Loading judge statistics...</Typography>
                </div>
            </div>
        );
    }

    const qualificationData = getQualificationStats();
    const genderData = getGenderStats();
    const raceData = getRaceStats();
    const experienceData = getExperienceStats();
    const timesJudgedData = getTimesJudgedStats();
    const categoryData = getCategoryStats();
    const eventTypeData = getEventTypeStats();
    const regionData = getRegionStats();
    const experienceVsTimesData = getExperienceVsTimesData();
    const averageStats = getAverageStats();
    const mostExperiencedJudges = getMostExperiencedJudges();

    return (
        <div className="mt-12 mb-8 flex flex-col gap-6">
            {/* Header and Filters */}
            <Card className="bg-white border border-indigo-200 rounded-xl shadow-xl">
                <CardHeader className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-indigo-200 rounded-t-xl">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
                        <Typography variant="h4" className="text-indigo-800 font-bold flex-grow">
                            Judge Statistics Dashboard
                        </Typography>
                        
                        {/* Filters - Scrollable Container */}
                        <div className="w-full lg:w-auto">
                            <div className="flex flex-wrap gap-4 " style={{ scrollbarWidth: 'thin' }}>
                                <div className="flex-shrink-0 w-48">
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
                                
                                <div className="flex-shrink-0 w-48">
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
                                
                                <div className="flex-shrink-0 w-48">
                                    <Select
                                        label="Filter by Region"
                                        value={filters.region}
                                        onChange={(value) => setFilters(prev => ({ ...prev, region: value }))}
                                        className="bg-white"
                                    >
                                        <Option value="all">All Regions</Option>
                                        {getUniqueRegions().map((region) => (
                                            <Option key={region} value={region}>
                                                {region}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>
                                
                                <div className="flex-shrink-0 w-48">
                                    <Select
                                        label="Filter by Qualification"
                                        value={filters.qualification}
                                        onChange={(value) => setFilters(prev => ({ ...prev, qualification: value }))}
                                        className="bg-white"
                                    >
                                        <Option value="all">All Qualifications</Option>
                                        {getUniqueQualifications().map((qual) => (
                                            <Option key={qual} value={qual}>
                                                {qual}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>
                                
                                <div className="flex-shrink-0 w-48">
                                    <Select
                                        label="Filter by Category"
                                        value={filters.category}
                                        onChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
                                        className="bg-white"
                                    >
                                        <Option value="all">All Categories</Option>
                                        {getUniqueCategories().map((category) => (
                                            <Option key={category} value={category}>
                                                {category}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>
                                
                                <div className="flex-shrink-0 w-48">
                                    <Select
                                        label="Years of Experience"
                                        value={filters.yearsjudged}
                                        onChange={(value) => setFilters(prev => ({ ...prev, yearsjudged: value }))}
                                        className="bg-white"
                                    >
                                        <Option value="all">All Experience</Option>
                                        <Option value="novice">Novice (0-2 years)</Option>
                                        <Option value="experienced">Experienced (3-7 years)</Option>
                                        <Option value="veteran">Veteran (8+ years)</Option>
                                    </Select>
                                </div>
                                
                                <div className="flex-shrink-0 w-48">
                                    <Select
                                        label="Times Judged"
                                        value={filters.timesjudged}
                                        onChange={(value) => setFilters(prev => ({ ...prev, timesjudged: value }))}
                                        className="bg-white"
                                    >
                                        <Option value="all">All Ranges</Option>
                                        <Option value="low">Low (1-10)</Option>
                                        <Option value="medium">Medium (11-30)</Option>
                                        <Option value="high">High (31+)</Option>
                                    </Select>
                                </div>
                                
                                <div className="flex-shrink-0 w-48">
                                    <Select
                                        label="Filter by Gender"
                                        value={filters.gender}
                                        onChange={(value) => setFilters(prev => ({ ...prev, gender: value }))}
                                        className="bg-white"
                                    >
                                        <Option value="all">All Genders</Option>
                                        <Option value="male">Male</Option>
                                        <Option value="female">Female</Option>
                                        <Option value="other">Other</Option>
                                    </Select>
                                </div>
                                
                                <div className="flex-shrink-0 w-48">
                                    <Select
                                        label="Filter by Race"
                                        value={filters.race}
                                        onChange={(value) => setFilters(prev => ({ ...prev, race: value }))}
                                        className="bg-white"
                                    >
                                        <Option value="all">All Races</Option>
                                        <Option value="african">African</Option>
                                        <Option value="white">White</Option>
                                        <Option value="coloured">Coloured</Option>
                                        <Option value="indian">Indian</Option>
                                        <Option value="asian">Asian</Option>
                                        <Option value="other">Other</Option>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Summary Cards */}
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white rounded-lg p-4 border border-indigo-300">
                            <Typography className="text-indigo-700 font-semibold">
                                Total Judges: <span className="text-blue-600 font-bold text-lg">{filteredJudges.length}</span>
                            </Typography>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-green-300">
                            <Typography className="text-green-700 font-semibold">
                                Avg Years Experience: <span className="text-green-600 font-bold text-lg">{averageStats.avgYears}</span>
                            </Typography>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-yellow-300">
                            <Typography className="text-yellow-700 font-semibold">
                                Avg Times Judged: <span className="text-yellow-600 font-bold text-lg">{averageStats.avgTimes}</span>
                            </Typography>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-purple-300">
                            <Typography className="text-purple-700 font-semibold">
                                Most Active Judge: <span className="text-purple-600 font-bold text-lg">{mostExperiencedJudges[0]?.name || 'N/A'}</span>
                            </Typography>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Statistics Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Qualification Distribution */}
                <Card className="bg-white border border-blue-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl border-b border-blue-200">
                        <Typography variant="h5" className="text-blue-800 font-bold text-center">
                            Qualification Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={qualificationData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {qualificationData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={qualificationColors[index % qualificationColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Experience Level Distribution */}
                <Card className="bg-white border border-green-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-t-xl border-b border-green-200">
                        <Typography variant="h5" className="text-green-800 font-bold text-center">
                            Experience Level Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={experienceData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {experienceData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={experienceColors[index % experienceColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Times Judged Distribution */}
                <Card className="bg-white border border-orange-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-t-xl border-b border-orange-200">
                        <Typography variant="h5" className="text-orange-800 font-bold text-center">
                            Times Judged Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={timesJudgedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#FED7AA" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fontSize: 12, fill: '#9A3412' }}
                                    />
                                    <YAxis tick={{ fontSize: 12, fill: '#9A3412' }} />
                                    <Tooltip 
                                        contentStyle={{ 
                                            backgroundColor: 'white', 
                                            border: '1px solid #FDBA74',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#F97316" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Gender Distribution */}
                <Card className="bg-white border border-pink-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-t-xl border-b border-pink-200">
                        <Typography variant="h5" className="text-pink-800 font-bold text-center">
                            Gender Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={genderData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {genderData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={genderColors[index % genderColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Race Distribution */}
                <Card className="bg-white border border-purple-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-t-xl border-b border-purple-200">
                        <Typography variant="h5" className="text-purple-800 font-bold text-center">
                            Race Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={raceData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {raceData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={raceColors[index % raceColors.length]} />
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
                <Card className="bg-white border border-teal-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-t-xl border-b border-teal-200">
                        <Typography variant="h5" className="text-teal-800 font-bold text-center">
                            Category Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={categoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#A7F3D0" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fontSize: 12, fill: '#134E4A' }}
                                        angle={-45}
                                        textAnchor="end"
                                        height={100}
                                    />
                                    <YAxis tick={{ fontSize: 12, fill: '#134E4A' }} />
                                    <Tooltip 
                                        contentStyle={{ 
                                            backgroundColor: 'white', 
                                            border: '1px solid #5EEAD4',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#14B8A6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Event Type Distribution */}
                <Card className="bg-white border border-indigo-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-t-xl border-b border-indigo-200">
                        <Typography variant="h5" className="text-indigo-800 font-bold text-center">
                            Event Type Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={eventTypeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#C7D2FE" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fontSize: 12, fill: '#3730A3' }}
                                    />
                                    <YAxis tick={{ fontSize: 12, fill: '#3730A3' }} />
                                    <Tooltip 
                                        contentStyle={{ 
                                            backgroundColor: 'white', 
                                            border: '1px solid #A5B4FC',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#6366F1" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Region Distribution */}
                <Card className="bg-white border border-red-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-t-xl border-b border-red-200">
                        <Typography variant="h5" className="text-red-800 font-bold text-center">
                            Region Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={regionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#FECACA" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fontSize: 12, fill: '#991B1B' }}
                                        angle={-45}
                                        textAnchor="end"
                                        height={80}
                                    />
                                    <YAxis tick={{ fontSize: 12, fill: '#991B1B' }} />
                                    <Tooltip 
                                        contentStyle={{ 
                                            backgroundColor: 'white', 
                                            border: '1px solid #FCA5A5',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#EF4444" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Experience vs Times Judged Scatter Plot */}
                <Card className="bg-white border border-yellow-200 rounded-xl shadow-lg lg:col-span-2">
                    <CardHeader className="pb-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-t-xl border-b border-yellow-200">
                        <Typography variant="h5" className="text-yellow-800 font-bold text-center">
                            Experience vs Times Judged (Scatter Plot)
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-96">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#FDE68A" />
                                    <XAxis 
                                        type="number" 
                                        dataKey="yearsjudged" 
                                        name="Years Judged"
                                        tick={{ fontSize: 12, fill: '#92400E' }}
                                        label={{ value: 'Years of Experience', position: 'insideBottom', offset: -10, style: { textAnchor: 'middle', fill: '#92400E' } }}
                                    />
                                    <YAxis 
                                        type="number" 
                                        dataKey="timesjudged" 
                                        name="Times Judged"
                                        tick={{ fontSize: 12, fill: '#92400E' }}
                                        label={{ value: 'Times Judged', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#92400E' } }}
                                    />
                                    <Tooltip 
                                        cursor={{ strokeDasharray: '3 3' }}
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                return (
                                                    <div className="bg-white p-3 border border-yellow-300 rounded-lg shadow-lg">
                                                        <p className="text-yellow-800 font-semibold">{data.name}</p>
                                                        <p className="text-yellow-600">{`Years: ${data.yearsjudged}`}</p>
                                                        <p className="text-yellow-600">{`Times: ${data.timesjudged}`}</p>
                                                        <p className="text-yellow-600">{`Qualification: ${data.qualification}`}</p>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Scatter data={experienceVsTimesData} fill="#F59E0B" />
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Most Experienced Judges */}
                <Card className="bg-white border border-emerald-200 rounded-xl shadow-lg lg:col-span-2">
                    <CardHeader className="pb-4 bg-gradient-to-r from-emerald-50 to-green-50 rounded-t-xl border-b border-emerald-200">
                        <Typography variant="h5" className="text-emerald-800 font-bold text-center">
                            Top 10 Most Experienced Judges
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {mostExperiencedJudges.map((judge, index) => (
                                <div key={index} className="bg-gradient-to-r from-emerald-50 to-green-50 p-4 rounded-lg border border-emerald-200">
                                    <Typography className="text-emerald-800 font-bold text-lg">
                                        {index + 1}. {judge.name}
                                    </Typography>
                                    <Typography className="text-emerald-600">
                                        Experience: {judge.years} years
                                    </Typography>
                                    <Typography className="text-emerald-600">
                                        Times Judged: {judge.times}
                                    </Typography>
                                    <Typography className="text-emerald-600">
                                        Qualification: {judge.qualification}
                                    </Typography>
                                </div>
                            ))}
                        </div>
                    </CardBody>
                </Card>
            </div>
        </div>
    );
};

export default JudgeStats;