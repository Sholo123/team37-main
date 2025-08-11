import React, { useState, useEffect } from "react";
import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Button,
    Input,
    Dialog,
    DialogHeader,
    DialogBody,
    DialogFooter,
} from "@material-tailwind/react";
import { Link, useNavigate } from "react-router-dom";
import AddSchool from "./addSchool";
import UpdateSchool from "./updateSchool";
import DeleteSchool from "./deleteSchool";

export function SchoolAdmin({Role}) {
    const [schools, setSchools] = useState([]);
    const [filteredSchools, setFilteredSchools] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showAll, setShowAll] = useState(false);
    const [loading, setLoading] = useState(true);
    const [selectedSchool, setSelectedSchool] = useState(null);
    const navigate = useNavigate();
    
    // Modal states
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // Fetch schools on component mount
    useEffect(() => {
        fetchSchools();
    }, []);

    // Filter schools based on search term
    useEffect(() => {
        if (searchTerm === "") {
            setFilteredSchools(schools);
        } else {
            const filtered = schools.filter(school => 
                school.schoolname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                school.schoolid.toString().includes(searchTerm)
            );
            setFilteredSchools(filtered);
        }
    }, [searchTerm, schools]);

    const fetchSchools = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/schools');
            if (response.ok) {
                const data = await response.json();
                setSchools(data);
                setFilteredSchools(data);
            } else {
                const errorData = await response.json();
                console.error("Failed to fetch schools:", errorData);
            }
        } catch (error) {
            console.error("Error fetching schools:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSchoolClick = (school) => {
        setSelectedSchool(school);
        setShowDetailsModal(true);
    };

    const handleEditClick = (school, e) => {
        e.stopPropagation();
        setSelectedSchool(school);
        setShowDetailsModal(true);
    };

    const handleAddSchool = () => {
        navigate('/schools/add');
    };

    const handleUpdateSuccess = () => {
        fetchSchools();
        setShowUpdateModal(false);
        setShowDetailsModal(false);
        setSelectedSchool(null);
    };

    const handleEditSchoolFromDetails = () => {
        setShowDetailsModal(false);
        setShowUpdateModal(true);
    };

    const handleCloseDetailsModal = () => {
        setShowDetailsModal(false);
        setSelectedSchool(null);
    };

   {/* const handleDeleteSuccess = () => {
        fetchSchools();
        setShowDeleteModal(false);
        setSelectedSchool(null);
    };*/}

    const displayedSchools = showAll ? filteredSchools : filteredSchools.slice(0, 10);

    return (
        
        <div className="mt-12 mb-8 flex flex-col gap-12">
            <Card className="bg-white border border-indigo-200 rounded-xl shadow-xl">
                <CardHeader className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-indigo-200 rounded-t-xl">
                    <div className="flex flex-row items-center gap-8">
                        <Typography variant="h6" color="blue-gray" className="flex-grow text-indigo-800 font-bold">
                            Schools Management
                        </Typography>
                        
                        {/* Search Bar */}
                        <div className="flex-grow max-w-md">
                            <Input
                                type="text"
                                placeholder="Search by School ID or Name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-white text-gray-700 border-indigo-300 focus:border-indigo-500 rounded-lg"
                                color="indigo"
                            />
                        </div>
                        
                        <Button
                            onClick={() => navigate("/schools/add")}
                            className="ml-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                        >
                            Add School
                        </Button>
                    </div>
                </CardHeader>

                <CardBody className="overflow-x-auto px-0 pt-0 pb-4 bg-white border-t border-indigo-200 rounded-b-xl">
                    {loading ? (
                        <div className="text-center py-8 text-indigo-600 font-semibold">Loading schools...</div>
                    ) : (
                        <>
                            <table className="w-full min-w-[640px] table-auto text-gray-700">
                                <thead>
                                    <tr className="bg-gradient-to-r from-indigo-50 to-blue-50">
                                        {["School ID", "School Name", "Region", "District", "Province", "Actions"].map((el) => (
                                            <th
                                                key={el}
                                                className="border-b border-indigo-300 py-4 px-5 text-left text-indigo-700 text-xs font-bold uppercase tracking-wider"
                                            >
                                                {el}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayedSchools.length > 0 ? (
                                        displayedSchools.map((school, index) => (
                                            <tr
                                                key={school.schoolid}
                                                className={`hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 cursor-pointer transition-all duration-200 ${
                                                    index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                                                }`}
                                                onClick={() => handleSchoolClick(school)}
                                            >
                                                <td className="py-4 px-5 border-b border-indigo-100">
                                                    <Typography className="text-sm font-semibold text-indigo-700">
                                                        {school.schoolid}
                                                    </Typography>
                                                </td>
                                                <td className="py-4 px-5 border-b border-indigo-100">
                                                    <Typography className="text-sm font-semibold text-gray-700">
                                                        {school.schoolname}
                                                    </Typography>
                                                </td>
                                                <td className="py-4 px-5 border-b border-indigo-100">
                                                    <Typography className="text-sm font-normal text-gray-600">
                                                        {school.region || "N/A"}
                                                    </Typography>
                                                </td>
                                                <td className="py-4 px-5 border-b border-indigo-100">
                                                    <Typography className="text-sm font-normal text-gray-600">
                                                        {school.district || "N/A"}
                                                    </Typography>
                                                </td>
                                                <td className="py-4 px-5 border-b border-indigo-100">
                                                    <Typography className="text-sm font-normal text-gray-600">
                                                        {school.province || "N/A"}
                                                    </Typography>
                                                </td>
                                                <td className="py-4 px-5 border-b border-indigo-100">
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            onClick={(e) => handleEditClick(school, e)}
                                                            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                                                        >
                                                            Edit
                                                        </Button>
                                                      {/*}  <Button
                                                            size="sm"
                                                            color="red"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedSchool(school);
                                                                setShowDeleteModal(true);
                                                            }}
                                                            className="px-3 py-1 bg-red-500 hover:bg-red-600"
                                                        >
                                                            Delete
                                                        </Button>*/}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="text-center py-12 text-gray-500 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg mx-4">
                                                <div className="flex flex-col items-center">
                                                    <Typography className="text-lg font-medium text-indigo-600">No schools found</Typography>
                                                    <Typography className="text-sm text-gray-500 mt-2">Try adjusting your search criteria</Typography>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                            
                            {/* View All Button */}
                            {filteredSchools.length > 10 && (
                                <div className="text-center mt-6">
                                    <Button
                                        onClick={() => setShowAll(!showAll)}
                                        variant="outlined"
                                        className="border-2 border-indigo-500 text-indigo-600 hover:bg-gradient-to-r hover:from-indigo-500 hover:to-blue-500 hover:text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 shadow-md hover:shadow-lg"
                                    >
                                        {showAll ? "Show Less" : `View All (${filteredSchools.length} schools)`}
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </CardBody>
            </Card>

            {/* School Details Modal */}
            {selectedSchool && showDetailsModal && (
                <Dialog 
                    open={showDetailsModal} 
                    handler={handleCloseDetailsModal} 
                    className="bg-white border-2 border-indigo-300 rounded-xl shadow-2xl"
                    size="md"
                >
                    <DialogHeader className="text-indigo-700 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl border-b border-indigo-200">
                        <Typography variant="h5" className="font-bold text-indigo-800">
                            School Details
                        </Typography>
                    </DialogHeader>
                    <DialogBody className="bg-white text-gray-700 p-6">
                        <div className="space-y-6">
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border-l-4 border-indigo-500">
                                <Typography variant="small" className="text-indigo-700 font-bold mb-1">School ID:</Typography>
                                <Typography className="text-gray-700 font-semibold text-lg">{selectedSchool.schoolid}</Typography>
                            </div>
                            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
                                <Typography variant="small" className="text-purple-700 font-bold mb-1">School Name:</Typography>
                                <Typography className="text-gray-700 font-semibold text-lg">{selectedSchool.schoolname}</Typography>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-lg border-l-4 border-cyan-500">
                                    <Typography variant="small" className="text-cyan-700 font-bold mb-1">Region:</Typography>
                                    <Typography className="text-gray-700 font-medium">{selectedSchool.region || "N/A"}</Typography>
                                </div>
                                <div className="bg-gradient-to-r from-green-50 to-teal-50 p-4 rounded-lg border-l-4 border-teal-500">
                                    <Typography variant="small" className="text-teal-700 font-bold mb-1">District:</Typography>
                                    <Typography className="text-gray-700 font-medium">{selectedSchool.district || "N/A"}</Typography>
                                </div>
                                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border-l-4 border-pink-500">
                                    <Typography variant="small" className="text-pink-700 font-bold mb-1">Province:</Typography>
                                    <Typography className="text-gray-700 font-medium">{selectedSchool.province || "N/A"}</Typography>
                                </div>
                            </div>
                        </div>
                    </DialogBody>
                    <DialogFooter className="bg-gradient-to-r from-gray-50 to-blue-50 border-t border-indigo-200 rounded-b-xl">
                        <Button
                            variant="text"
                            onClick={handleCloseDetailsModal}
                            className="mr-2 text-gray-600 hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors duration-200"
                        >
                            Close
                        </Button>
                        <Button
                            onClick={handleEditSchoolFromDetails}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                        >
                            Edit School
                        </Button>
                    </DialogFooter>
                </Dialog>
            )}

            {/* Update School Modal */}
            <UpdateSchool
                open={showUpdateModal}
                onClose={() => setShowUpdateModal(false)}
                onSuccess={handleUpdateSuccess}
                school={selectedSchool}
            />

            {/* Delete School Modal */}
           {/* <DeleteSchool
                open={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onSuccess={handleDeleteSuccess}
                school={selectedSchool}
            />*/}
        </div>
    );
}

export default SchoolAdmin;