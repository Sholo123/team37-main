import React, { useState, useEffect } from "react";
import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Select,
    Option,
} from "@material-tailwind/react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

const EventParticipationStats = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        role: "all",
        level: "all",
        province: "all"
    });

    // Color schemes for the charts
    const genderColors = ["#3B82F6", "#6366F1"];
    const disabilityColors = ["#1E40AF", "#8B5CF6"];
    const roleColors = ["#0EA5E9", "#3B82F6", "#6366F1", "#8B5CF6"];

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [users, filters]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/user/userprofile');
            if (response.ok) {
                const data = await response.json();
                console.log(data.users)
                setUsers(data.users || []);
            } else {
                console.error("Failed to fetch users");
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...users];

        if (filters.role !== "all") {
            filtered = filtered.filter(user => 
                user.role?.toLowerCase() === filters.role.toLowerCase()
            );
        }

        if (filters.province !== "all") {
            filtered = filtered.filter(user => 
                user.province?.toLowerCase() === filters.province.toLowerCase()
            );
        }

        if (filters.level !== "all") {
            filtered = filtered.filter(user => {
                if (filters.level === "regional") return user.region;
                if (filters.level === "district") return !user.region;
                if (filters.level === "international") return user.province === "International";
                return true;
            });
        }

        setFilteredUsers(filtered);
    };

    const getGenderStats = () => {
        const genderCount = filteredUsers.reduce((acc, user) => {
            const gender = user.gender.toLowerCase() || "Unknown";
            acc[gender] = (acc[gender] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(genderCount).map(([gender, count]) => ({
            name: gender,
            value: count,
            percentage: ((count / filteredUsers.length) * 100).toFixed(1)
        }));
    };

    const getDisabilityStats = () => {
        const disabilityCount = filteredUsers.reduce((acc, user) => {
            const hasDisability = user.disability === "yes" || user.disability === true;
            const key = hasDisability ? "Has Disability" : "No Disability";
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(disabilityCount).map(([status, count]) => ({
            name: status,
            value: count,
            percentage: ((count / filteredUsers.length) * 100).toFixed(1)
        }));
    };

    const getRoleStats = () => {
        const roleCount = filteredUsers.reduce((acc, user) => {
    const role = user.role || "Unknown";
    if (role.toLowerCase() !== "admin") {  
        acc[role] = (acc[role] || 0) + 1;
    }
    return acc;
}, {});


        return Object.entries(roleCount).map(([role, count]) => ({
            name: role.charAt(0).toUpperCase() + role.slice(1),
            value: count,
            percentage: ((count / filteredUsers.length) * 100).toFixed(1)
        }));
    };

    const getProvinceStats = () => {
        const provinceCount = filteredUsers.reduce((acc, user) => {
            const province = user.province || "Unknown";
            acc[province] = (acc[province] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(provinceCount)
            .map(([province, count]) => ({
                name: province,
                value: count
            }))
            .sort((a, b) => b.value - a.value);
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
                    <Typography className="mt-4 text-blue-600">Loading participation statistics...</Typography>
                </div>
            </div>
        );
    }

 

    const genderData = getGenderStats();
    const disabilityData = getDisabilityStats();
    const roleData = getRoleStats();
    const provinceData = getProvinceStats();

    return (
        <div className="mt-12 mb-8 flex flex-col gap-6">
            {/* Header and Filters */}
            <Card className="bg-white border border-indigo-200 rounded-xl shadow-xl">
                <CardHeader className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-indigo-200 rounded-t-xl">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
                        <Typography variant="h4" className="text-indigo-800 font-bold flex-grow">
                            Event Participation Statistics
                        </Typography>
                        
                        {/* Filters */}
                        <div className="flex flex-wrap gap-4">
                            <div className="w-48">
                                <Select
                                    label="Filter by Role"
                                    value={filters.role}
                                    onChange={(value) => setFilters(prev => ({ ...prev, role: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Roles</Option>
                                    <Option value="learner">Learner</Option>
                                    <Option value="teacher">Teacher</Option>
                                    <Option value="judge">Judge</Option>
                                </Select>
                            </div>
                            
                            <div className="w-48">
                                <Select
                                    label="Filter by Level"
                                    value={filters.level}
                                    onChange={(value) => setFilters(prev => ({ ...prev, level: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Levels</Option>
                                    <Option value="regional">Regional</Option>
                                    <Option value="district">District</Option>
                                    <Option value="international">International</Option>
                                </Select>
                            </div>
                            
                            <div className="w-48">
                                <Select
                                    label="Filter by Province"
                                    value={filters.province}
                                    onChange={(value) => setFilters(prev => ({ ...prev, province: value }))}
                                    className="bg-white"
                                >
                                    <Option value="all">All Provinces</Option>
                                    <Option value="gauteng">Gauteng</Option>
                                    <Option value="western cape">Western Cape</Option>
                                    <Option value="kwazulu-natal">KwaZulu-Natal</Option>
                                    <Option value="eastern cape">Eastern Cape</Option>
                                    <Option value="limpopo">Limpopo</Option>
                                    <Option value="mpumalanga">Mpumalanga</Option>
                                    <Option value="north west">North West</Option>
                                    <Option value="northern cape">Northern Cape</Option>
                                    <Option value="free state">Free State</Option>
                                </Select>
                            </div>
                        </div>
                    </div>
                    
                    <div className="mt-4 bg-white rounded-lg p-4 border border-indigo-300">
                        <Typography className="text-indigo-700 font-semibold">
                            Total Participants: <span className="text-blue-600 font-bold text-lg">{filteredUsers.length}</span>
                        </Typography>
                    </div>
                </CardHeader>
            </Card>

            {/* Statistics Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gender Distribution */}
                <Card className="bg-white border border-blue-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl border-b border-blue-200">
                        <Typography variant="h5" className="text-blue-800 font-bold text-center">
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

                {/* Disability Status */}
                <Card className="bg-white border border-indigo-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-t-xl border-b border-indigo-200">
                        <Typography variant="h5" className="text-indigo-800 font-bold text-center">
                            Disability Status
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={disabilityData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {disabilityData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={disabilityColors[index % disabilityColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Role Distribution */}
                <Card className="bg-white border border-blue-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-t-xl border-b border-blue-200">
                        <Typography variant="h5" className="text-blue-800 font-bold text-center">
                            Role Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={roleData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {roleData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={roleColors[index % roleColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardBody>
                </Card>

                {/* Province Distribution */}
                <Card className="bg-white border border-indigo-200 rounded-xl shadow-lg">
                    <CardHeader className="pb-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-t-xl border-b border-indigo-200">
                        <Typography variant="h5" className="text-indigo-800 font-bold text-center">
                            Province Distribution
                        </Typography>
                    </CardHeader>
                    <CardBody className="pt-4">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={provinceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                                    <XAxis 
                                        dataKey="name" 
                                        angle={-45}
                                        textAnchor="end"
                                        height={100}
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
                                    <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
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
                        Summary Statistics
                    </Typography>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white p-4 rounded-lg border border-blue-200 text-center">
                            <Typography className="text-2xl font-bold text-blue-600">
                                {genderData.find(g => g.name.toLowerCase() === 'male')?.value || 0}
                            </Typography>
                            <Typography className="text-blue-800 font-medium">Male</Typography>
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-indigo-200 text-center">
                            <Typography className="text-2xl font-bold text-indigo-600">
                                {genderData.find(g => g.name.toLowerCase() === 'female')?.value || 0}
                            </Typography>
                            <Typography className="text-indigo-800 font-medium">Female</Typography>
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-purple-200 text-center">
                            <Typography className="text-2xl font-bold text-purple-600">
                                {disabilityData.find(d => d.name === 'Has Disability')?.value || 0}
                            </Typography>
                            <Typography className="text-purple-800 font-medium">With Disability</Typography>
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-blue-200 text-center">
                            <Typography className="text-2xl font-bold text-blue-600">
                                {roleData.find(r => r.name === 'Learner')?.value || 0}
                            </Typography>
                            <Typography className="text-blue-800 font-medium">Learners</Typography>
                        </div>
                    </div>
                </CardBody>
            </Card>
        </div>
    );
};


export default EventParticipationStats;