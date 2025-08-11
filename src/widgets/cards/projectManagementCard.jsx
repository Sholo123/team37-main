import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";

function ProjectManagementCard() {
  const [learnerId, setLearnerId] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [eventId, setEventId] = useState('');
  const navigate = useNavigate();


  const [schoolName, setSchoolName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [projectCategory, setProjectCategory] = useState('');
  const [description, setDescription] = useState('');
  const [electricityRequired, setElectricityRequired] = useState(null);
  const [supportingDocument, setSupportingDocument] = useState(null);

  const toBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const uploadToSupabase = async (base64, fileNamePrefix) => {
    try {
      const response = await fetch("/api/upload-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64, fileNamePrefix }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return data.publicUrl;
    } catch (err) {
      console.error("Supabase upload failed:", err);
      alert("Failed to upload document.");
      return null;
    }
  };

  const handleDocumentUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await toBase64(file);
        const publicUrl = await uploadToSupabase(base64, "project-documents");
        if (publicUrl) setSupportingDocument(publicUrl);
      } catch (err) {
        console.error("Error uploading project document:", err);
      }
    }
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();

    // if (!projectTitle || !projectCategory || !description || !supportingDocument /*|| electricityRequired === null*/) {
    //   return alert("Please complete all required fields.");
    // }
    
  const payload = {
    schoolid: schoolId,
    learnerid: learnerId,
    projectname: projectTitle,
    description,
    supportingdocument: supportingDocument,
    category: projectCategory,
    status: "Not Judged",
    badge: "none",
    ethicalstatus: electricityRequired ? "yes" : "no",
    timeregistered: new Date().toISOString().split("T")[1].split(".")[0],
    eventid: eventId,
  };


    try {
      const response = await fetch("/api/projects/create/project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.message);

      alert("Project submitted successfully!");
    } catch (err) {
      console.error("Project creation error:", err);
      alert("Error submitting project.");
    }
  };

  useEffect(() => {
  const fetchUserData = async () => {
    try {
      const loggedInUserId = localStorage.getItem("userId");
      if (!loggedInUserId) return alert("Please log in first");
      console.log("Logged in user ID:", loggedInUserId);
      const resUser = await fetch(`/api/user/get/userProfile/${loggedInUserId}`);
      const { profile } = await resUser.json();

      // Determine the actual target user: either the teacher viewing a learner, or the learner themselves
      const targetUserId =
        profile.role === "teacher"
          ? localStorage.getItem("learnerId")
          : loggedInUserId;

      if (!targetUserId) return alert("Learner not selected or user ID missing");

      // Fetch learner and event details
      const [resLearner, resEvent] = await Promise.all([
        fetch(`/api/learners/get/user/${targetUserId}`),
        fetch(`/api/get/user/event/${targetUserId}`),
      ]);

      const data = await resLearner.json();
      const data2 = await resEvent.json();

      if (!resLearner.ok || !resEvent.ok) {
        throw new Error(data.message || "Failed to fetch data.");
      }

      setSchoolName(data.schoolname);
      setLearnerId(data.learnerid);
      setSchoolId(data.schoolid);
      setEventId(data2.eventId);
    } catch (err) {
      console.error("Failed to fetch user data:", err);
      alert("Unable to fetch user details.");
    }
  };

  fetchUserData();
}, []);


  return (
    <div className="bg-white rounded-xl shadow-md p-6 w-full max-w-6xl mx-auto mt-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">
          Project by: TT TE | Progress: No Submission Made
        </h3>
        <button
          onClick={() => navigate(-1)}
          className="text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm rounded-md"
        >
          Go Back
        </button>
      </div>

      <form onSubmit={handleProjectSubmit} className="space-y-6">
        <h4 className="text-gray-500 uppercase text-sm font-semibold">Project Information</h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Project System ID</label>
            <p className="mt-1 border border-gray-300 rounded-md px-3 py-2 bg-gray-100">9431</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">School</label>
            <select disabled value={schoolName} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2">
              <option value="schoolName">{schoolName}</option>
            </select>
          </div>
        </div>

        <h4 className="text-gray-700 text-lg font-bold mt-6">Project Step I</h4>

        <div>
          <label className="block text-sm font-medium text-gray-700">Project Title</label>
          <input
            type="text"
            placeholder="Enter your project title"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            // required
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Project Category</label>
          <select
            value={projectCategory}
            onChange={(e) => setProjectCategory(e.target.value)}
            // required
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2"
          >
            <option value="">Select category </option>
            <option value="agricultural sciences">Agricultural Sciences</option>
            <option value="animal sciences">Animal Sciences</option>
            <option value="biomedical and medical sciences">Biomedical And Medical Sciences</option>
            <option value="chemistry and biochemistry">Chemistry and Biochemistry</option>
            <option value="computer sciences">Computer Sciences</option>
            <option value="earth sciences">Earth Sciences</option>
            <option value="energy">Energy</option>
            <option value="engineering">Engineering</option>
            <option value="environmental studies">Environmental Studies</option>
            <option value="mathematics">Mathematics</option>
            <option value="plant sciences">Plant Sciences</option>
            <option value="physics, astronomy & space science">Physics</option>
            <option value="social sciences">Social Sciences</option>
            
            {/* Add the rest as needed */}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Project Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2"
            placeholder="Describe your project..."
            rows={4}
            // required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Does the project need electricity?
          </label>
          <div className="flex items-center space-x-4 mt-2">
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name="electricity"
                value="yes"
                checked={electricityRequired === true}
                onChange={() => setElectricityRequired(true)}
              />
              <span>Yes</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name="electricity"
                value="no"
                checked={electricityRequired === false}
                onChange={() => setElectricityRequired(false)}
              />
              <span>No</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mt-4 mb-1">
            Submit your research plan (PDF only)
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleDocumentUpload}
            className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {supportingDocument && <p className="text-green-600 text-sm mt-1">Document uploaded ✅</p>}
        </div>

        <div className="text-right">
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">Save Project</button>
        </div>
      </form>
    </div>
  );
}

export default ProjectManagementCard;
