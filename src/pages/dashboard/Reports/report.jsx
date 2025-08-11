import React, { useState } from "react";
import EventParticipationStats from "./eventParticipation";
import EventProjectsStats from "./eventProjectsStats";
import ConflictMarksReport from "./eventConflicts";
import JudgeStats from "./eventJudgesStat";


function ProjectStats() {

  return (
    <div className="p-6 text-center text-blue-700 font-semibold">
     <EventProjectsStats/>
     
    </div>
  );
}
function JudgesStats() {

  return (
    <div className="p-6 text-center text-blue-700 font-semibold">
     <JudgeStats/>
     
    </div>
  );
}

function MarksStats() {
  return (
    <div className="p-6 text-center text-blue-700 font-semibold">
      <ConflictMarksReport/>
    </div>
  );
}

export function Reports() {
  const [activeTab, setActiveTab] = useState("event");

  return (
    <div className="w-full">
      {/* Navigation Bar */}
      <nav className="flex space-x-4 bg-blue-100 p-4 rounded-md shadow-md mb-6">
        <button
          onClick={() => setActiveTab("event")}
          className={`px-4 py-2 rounded ${
            activeTab === "event"
              ? "bg-blue-600 text-white"
              : "bg-white text-blue-600 border border-blue-600"
          }`}
        >
          Event Participant Stats
        </button>
        <button
          onClick={() => setActiveTab("project")}
          className={`px-4 py-2 rounded ${
            activeTab === "project"
              ? "bg-blue-600 text-white"
              : "bg-white text-blue-600 border border-blue-600"
          }`}
        >
          Project Stats
        </button>
        <button
          onClick={() => setActiveTab("marks")}
          className={`px-4 py-2 rounded ${
            activeTab === "marks"
              ? "bg-blue-600 text-white"
              : "bg-white text-blue-600 border border-blue-600"
          }`}
        >
          Conflicts Stats
        </button>

         <button
          onClick={() => setActiveTab("judges")}
          className={`px-4 py-2 rounded ${
            activeTab === "judges"
              ? "bg-blue-600 text-white"
              : "bg-white text-blue-600 border border-blue-600"
          }`}
        >
          Judges Stats
        </button>
      </nav>

      {/* Conditional Rendering */}
      {activeTab === "event" && <EventParticipationStats />}
      {activeTab === "project" && <ProjectStats />}
      {activeTab === "marks" && <MarksStats />}
       {activeTab === "judges" && <JudgeStats />}
    </div>
  );
}

export default Reports;
