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
import { useNavigate } from "react-router-dom";

export function SchoolTeacher() {
    const [learners, setLearners] = useState([]);
    const [filteredLearners, setFilteredLearners] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showAll, setShowAll] = useState(false);
    const [loading, setLoading] = useState(true);
    const [selectedLearner, setSelectedLearner] = useState(null);
    const [teacherSchool, setTeacherSchool] = useState("");
    const navigate = useNavigate();

    // Fetch learners on component mount
    useEffect(() => {
        fetchLearners();
       
    },[]);

    // Filter learners based on search term
    useEffect(() => {
        if (searchTerm === "") {
            setFilteredLearners(learners);
        } else {
            const filtered = learners.filter(learner => 
                learner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                learner.surname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                learner.userid.toString().includes(searchTerm) ||
                learner.grade.toString().includes(searchTerm)
            );
            setFilteredLearners(filtered);
        }
    }, [searchTerm, learners]);

    const fetchLearners = async () => {
        const userId = localStorage.getItem("userId");
        try {
            setLoading(true);
            const response = await fetch(`/api/learners/getLearnersFromSchool/${userId}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data)
                setLearners(data.learners || []);
                setFilteredLearners(data.learners || []);
                setTeacherSchool(data.schoolName || "Your School");
            } else {
                const errorData = await response.json();
                console.log("teacher",userId);
                console.error("Failed to fetch learners:", errorData);
            }
        } catch (error) {
            console.error("Error fetching learners:", error);
        } finally {
            setLoading(false);
        }
    };
 
        
    const handleAddLearner = () => {
        navigate('/teacher/learner/register');       
    };

    const handleLearnerClick = (learner) => {
        localStorage.setItem("learnerId", learner.userid);
        navigate("/teacher/learner/view", { state: { learner } });
    }; 

    const displayedLearners = showAll ? filteredLearners : filteredLearners.slice(0, 10);

    return (
        <div className="mt-12 mb-8 flex flex-col gap-12">
            <Card className="bg-white border border-blue-200 rounded-lg shadow-lg">
                <CardHeader className="mb-6 p-6 bg-blue-50 border-b border-blue-200 rounded-t-lg">
                    <div className="flex flex-row items-center gap-8">
                        <div className="flex-grow">
                            <Typography variant="h6" color="blue-gray" className="mb-1">
                                Learners in {teacherSchool}
                            </Typography>
                            <Typography variant="small" color="gray" className="font-normal">
                                View all learners in your school
                            </Typography>
                        </div>
                        
                        {/* Search Bar */}
                        <div className="flex-grow max-w-md">
                            <Input
                                type="text"
                                placeholder="Search by Name, Learner ID, or Grade..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-white text-gray-800 border-blue-300 focus:border-blue-500"
                                color="blue"
                            />
                        </div>
                        
                        <Button
                            onClick={handleAddLearner}
                            className="ml-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors duration-300"
                        >
                            Add Learner
                        </Button>
                    </div>
                </CardHeader>

                <CardBody className="overflow-x-auto px-0 pt-0 pb-4 bg-white border-t border-blue-200 rounded-b-lg">
                    {loading ? (
                        <div className="text-center py-8 text-blue-800">Loading learners...</div>
                    ) : (
                        <>
                            <table className="w-full min-w-[640px] table-auto text-gray-800 text-lg">
                                <thead>
                                    <tr>
                                        {["Learner ID", "First Name", "Last Name", "Grade", "Gender", "Actions"].map((el) => (
                                            <th
                                                key={el}
                                                className="border-b border-blue-300 py-3 px-5 text-left text-blue-700 text-sm font-bold uppercase"
                                            >
                                                {el}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayedLearners.length > 0 ? (
                                        displayedLearners.map((learner) => (
                                            <tr
                                                key={learner.userid}
                                                className="hover:bg-blue-50 cursor-pointer transition-colors duration-200"
                                                onClick={() => handleLearnerClick(learner)}
                                            >
                                                <td className="py-3 px-5 text-lg border-b border-blue-200">
                                                    <Typography className="text-lg font-semibold text-blue-700">
                                                        {learner.userid}
                                                    </Typography>
                                                </td>
                                                <td className="py-3 px-5 border-b border-blue-200">
                                                    <Typography className="text-lg font-semibold text-gray-800">
                                                        {learner.name}
                                                    </Typography>
                                                </td>
                                                <td className="py-3 px-5 border-b border-blue-200">
                                                    <Typography className="text-sm font-semibold text-gray-800">
                                                        {learner.surname}
                                                    </Typography>
                                                </td>
                                                <td className="py-3 px-5 border-b border-blue-200">
                                                    <Typography className="text-sm font-normal text-gray-600">
                                                        Grade {learner.grade || "N/A"}
                                                    </Typography>
                                                </td>
                                              {/*  <td className="py-3 px-5 border-b border-blue-200">
                                                    <Typography className="text-xs font-normal text-gray-600">
                                                        {learner.age || "N/A"}
                                                    </Typography>
                                                </td>*/}
                                                <td className="py-3 px-5 border-b border-blue-200">
                                                    <Typography className="text-sm font-normal text-gray-600">
                                                        {learner.gender || "N/A"}
                                                    </Typography>
                                                </td>
                                                <td className="py-3 px-5 border-b border-blue-200">
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            color="blue"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleLearnerClick(learner);
                                                            }}
                                                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700"
                                                        >
                                                            View
                                                        </Button>
                                                   
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="text-center py-8 text-gray-500">
                                                No learners found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                            
                            {/* View All Button */}
                            {filteredLearners.length > 10 && (
                                <div className="text-center mt-4">
                                    <Button
                                        onClick={() => setShowAll(!showAll)}
                                        variant="outlined"
                                        color="blue"
                                        className="border-blue-600 text-blue-700 hover:bg-blue-600 hover:text-white"
                                    >
                                        {showAll ? "Show Less" : `View All (${filteredLearners.length} learners)`}
                                    </Button>
                                </div>
                            )}

                            {/* Summary Stats */}
                            {learners.length > 0 && (
                                <div className="mt-6 px-6 py-4 bg-blue-50 border-t border-blue-200">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                                        <div>
                                            <Typography variant="h6" color="blue" className="font-bold">
                                                {learners.length}
                                            </Typography>
                                            <Typography variant="small" color="gray" className="font-normal">
                                                Total Learners
                                            </Typography>
                                        </div>
                                        <div>
                                            <Typography variant="h6" color="blue" className="font-bold">
                                                {[...new Set(learners.map(l => l.grade))].length}
                                            </Typography>
                                            <Typography variant="small" color="gray" className="font-normal">
                                                Total Grade Levels
                                            </Typography>
                                        </div>
                                        <div>
                                            <Typography variant="h6" color="blue" className="font-bold">
                                                {filteredLearners.length}
                                            </Typography>
                                            <Typography variant="small" color="gray" className="font-normal">
                                                Filtered Results
                                            </Typography>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardBody>
            </Card>

            {/* Learner Details Modal */}
            {selectedLearner && (
                <Dialog open={!!selectedLearner} handler={() => setSelectedLearner(null)} className="bg-white border border-blue-300">
                    <DialogHeader className="text-blue-700 bg-blue-50">
                        Learner Details
                    </DialogHeader>
                    <DialogBody className="bg-white text-gray-800">
                        <div className="space-y-4">
                            <div>
                                <Typography variant="small" className="text-blue-700 font-semibold">Learner ID:</Typography>
                                <Typography className="text-gray-800">{selectedLearner.learnerid}</Typography>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Typography variant="small" className="text-blue-700 font-semibold">First Name:</Typography>
                                    <Typography className="text-gray-800">{selectedLearner.name}</Typography>
                                </div>
                                <div>
                                    <Typography variant="small" className="text-blue-700 font-semibold">Last Name:</Typography>
                                    <Typography className="text-gray-800">{selectedLearner.surname}</Typography>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Typography variant="small" className="text-blue-700 font-semibold">Grade:</Typography>
                                    <Typography className="text-gray-800">Grade {selectedLearner.grade || "N/A"}</Typography>
                                </div>
                                <div>
                                    <Typography variant="small" className="text-blue-700 font-semibold">Age:</Typography>
                                    <Typography className="text-gray-800">{selectedLearner.age || "N/A"}</Typography>
                                </div>
                            </div>
                            <div>
                                <Typography variant="small" className="text-blue-700 font-semibold">Gender:</Typography>
                                <Typography className="text-gray-800">{selectedLearner.gender || "N/A"}</Typography>
                            </div>
                            {selectedLearner.dateofbirth && (
                                <div>
                                    <Typography variant="small" className="text-blue-700 font-semibold">Date of Birth:</Typography>
                                    <Typography className="text-gray-800">
                                        {new Date(selectedLearner.dateofbirth).toLocaleDateString()}
                                    </Typography>
                                </div>
                            )}
                            {selectedLearner.email && (
                                <div>
                                    <Typography variant="small" className="text-blue-700 font-semibold">Email:</Typography>
                                    <Typography className="text-gray-800">{selectedLearner.email}</Typography>
                                </div>
                            )}
                        </div>
                    </DialogBody>
                    <DialogFooter className="bg-white border-t border-blue-300">
                        <Button
                            variant="text"
                            color="red"
                            onClick={() => setSelectedLearner(null)}
                            className="mr-1"
                        >
                            Close
                        </Button>
                        
                    </DialogFooter>
                </Dialog>
            )}
        </div>
    );
}

export default SchoolTeacher;