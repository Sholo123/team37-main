// src/pages/admin/EventDetails.jsx
import React, { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Tabs,
  TabsHeader,
  TabsBody,
  Tab,
  TabPanel,
  Button,
  Select,
  Option,
  Input,
} from "@material-tailwind/react";
import { useParams } from "react-router-dom";
import bg from "../../assets/img/dashboard-bg-shape-1.jpg";
import { DashboardNavbar } from "@/widgets/layout";
import Projects from "./projectView";
const categories = [
  "agricultural sciences",
  "animal sciences",
  "biomedical and medical sciences",
  "chemistry and biochemistry",
  "computer sciences and software development",
  "earth sciences",
  "energy",
  "engineering",
  "environmental studies",
  "mathematics",
  "plant sciences",
  "physics, astronomy & space sciences",
  "social sciences",
];

const EventDetails = () => {
  const { eventid } = useParams();
  const [event, setEvent] = useState(null);
  const [judges, setJudges] = useState([]);
  
  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  const [categoryToAdd, setCategoryToAdd] = useState("");
  const [judgeToAdd, setJudgeToAdd] = useState("");

  const [judgeSearch, setJudgeSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");

  const [projectToAssign, setProjectToAssign] = useState("");
  const [loading, setLoading] = useState(false);

  const [loadingConveners, setLoadingConveners] = useState(false);
  const [loadingProjects, setLoadingProjects] = useState(false); // Optional: if not using shared "loading"

  const [conveners, setConveners] = useState([]);


  useEffect(() => {
    // Gettting the event using evet id.
    fetch(`/api/events/get/event/details/${eventid}`)
      .then((res) => res.json())
      .then((data) => setEvent(data));

    // Getting Judges signed up for the event
    fetch(`/api/event/judges/${eventid}`)
      .then((res) => res.json())
      .then((data) => { 
        setJudges(data.judges || []);
    });
      
    // Getting convenors for the categories of the event
   /*  fetch(`/api/event/conveners/${eventid}`)
      .then((res) => res.json())
      .then((data) => {
        setConveners(data.conveners || []);
      });
       */
    // Getting projects for the event  
    fetch(`/api/projects/event/${eventid}`)
      .then((res) => res.json())
      .then((data) => { 
        setProjects(data.projects || []);
    });

    //Getting Projects for the Judges
    fetch(`/api/event/judge/projects/${eventid}`)
      .then((res) => res.json())
      .then((data) => {
        setJudges(data.assignments || []);
    });

      
  }, [eventid]);

  

  const handleRemoveConvener = async (userid) => {
    const res = await fetch(`/api/conveners/${eventid}/${userid}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setConveners((prev) => prev.filter((c) => c.userid !== userid));
    }
  };

  const handleAddConvener = async () => {
  if (!categoryToAdd || !judgeToAdd) {
    return alert("Select both judge and category");
  }

  try {
    const res = await fetch(`/api/conveners/${eventid}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: categoryToAdd, userid: judgeToAdd }),
    });

    const data = await res.json();

    if (res.ok) {
      setConveners((prev) => [...prev, data]);
      setCategoryToAdd("");
      setJudgeToAdd("");
    } else {
      alert(data.error || "Failed to add convener.");
    }
  } catch (error) {
    console.error("Error adding convener:", error);
    alert("An unexpected error occurred while adding convener.");
  }
};

useEffect(() => {
  // Initial fetch on mount or eventid change
  fetch(`/api/event/conveners/${eventid}`)
    .then(res => res.json())
    .then(data => setConveners(data.conveners || []));
}, [eventid]);

const handleAutoAllocate = async () => {
  const confirm = window.confirm("Automatically assign conveners by category?");
  if (!confirm) return;

  try {
    setLoadingConveners(true);
    const res = await fetch(`/api/conveners/appoint/${eventid}`, { method: "POST" });
    const result = await res.json();

    if (res.ok) {
      setConveners(result.conveners || []);
    } else {
      alert(result.message || "Failed to auto allocate conveners");
    }
  } catch (err) {
    alert("Error during auto allocation");
    console.error(err);
  } finally {
    setLoadingConveners(false);
  }
};

const handleRetryRejected = async () => {
  const confirm = window.confirm("This will attempt to find new conveners for all rejected applications. This action cannot be undone. Proceed?");
  if (!confirm) return;

  try {
    setLoadingConveners(true);
    const res = await fetch(`/api/conveners/retry-rejected/${eventid}`, { method: "POST" });
    const result = await res.json();

    if (res.ok) {
      setConveners(result.conveners || []);
      alert(result.message || "Successfully retried rejected conveners.");
    } else {
      alert(result.message || "Failed to retry rejected conveners");
    }
  } catch (err) {
    alert("Error during retry operation");
    console.error(err);
  } finally {
    setLoadingConveners(false);
  }
};





  const filteredJudges = judges.filter(j =>
    `${j.firstname} ${j.lastname} ${j.email}`.toLowerCase().includes(judgeSearch.toLowerCase())
  );

  const filteredProjects = projects.filter(p =>
    `${p.projectname} ${p.projectid} ${p.learnerid}`.toLowerCase().includes(projectSearch.toLowerCase())
  );


  const fetchJudgesWithProjects = async () => {
  try {
    const res = await fetch(`/api/event/judge/projects/${eventid}`);
    const data = await res.json();
    setJudges(data.assignments || []);
  } catch (error) {
    console.error("Failed to fetch judge-project data:", error);
  }
};

const handleAllocateProjects = async () => {
  try {
    setLoadingProjects(true);
    const res = await fetch(`/api/event/allocate/projects/${eventid}`, { method: "POST" });
    const data = await res.json();
    alert(data.message || "Projects allocated");
    fetchJudgesWithProjects();
  } catch (err) {
    alert("Failed to auto allocate projects");
    console.error(err);
  } finally {
    setLoadingProjects(false);
  }
};

const handleAssignProject = async () => {
  if (!judgeToAdd || !projectToAssign) return alert("Select both judge and project");

  try {
    const res = await fetch(`/api/event/judgeprojects/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judgeid: judgeToAdd, projectid: projectToAssign, eventid: eventid }),
    });

    const data = await res.json();

    if (res.ok) {
      alert("Project assigned successfully");
      fetchJudgesWithProjects();
    } else {
      alert(data.error || "Failed to assign project");
    }
  } catch (err) {
    console.error("Assign project error:", err);
    alert("Failed to assign project");
  }
};

const handleRemoveProject = async (judgeid, projectid) => {
  //const confirm = window.confirm("Remove this project from the judge?");
  //if (!confirm) return;

  try {
    const res = await fetch(`/api/event/judgeprojects/${judgeid}/${projectid}`, {
      method: "DELETE",
    });

    if (res.ok) {
      //alert("Project removed");
      fetchJudgesWithProjects();
    } else {
      alert("Failed to remove project");
    }
  } catch (err) {
    console.error(err);
    alert("Error removing project");
  }
};


  return (
    <div className="p-4 min-h-screen bg-gray-200 " style={{ backgroundImage: `url(${bg})` }}>
      <DashboardNavbar />
      <Card className="mb-6 mt-4">
        <CardHeader shadow={false} floated={false} className="mb-2">
          <Typography variant="h4" className="text-blue-800">Event Details</Typography>
          <Typography variant="small" color="gray">
            Event ID: {eventid}
          </Typography>
        </CardHeader>
        <CardBody>
          <Tabs value={activeTab} onChange={(val) => setActiveTab(val)}>
            <TabsHeader className="bg-blue-900 rounded-lg">
              <Tab value="overview">Overview</Tab>
              <Tab value="conveners">Conveners</Tab>
              <Tab value="judges">Judges</Tab>
              <Tab value="projects">Projects</Tab>
            </TabsHeader>
            <TabsBody>
              <TabPanel value="overview">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Typography variant="h6" className="text-blue-800">Event Name</Typography>
                    <Typography>{event?.name || "Unnamed Event"}</Typography>
                  </div>

                  <div className="space-y-2">
                    <Typography variant="h6" className="text-blue-800">Event Type</Typography>
                    <Typography>{event?.type || "N/A"}</Typography>
                  </div>

                  <div className="space-y-2">
                    <Typography variant="h6" className="text-blue-800">Region</Typography>
                    <Typography>{event?.region || "N/A"}</Typography>
                  </div>

                  <div className="space-y-2">
                    <Typography variant="h6" className="text-blue-800">Venue</Typography>
                    <Typography>{event?.venue || "N/A"}</Typography>
                  </div>

                  <div className="space-y-2">
                    <Typography variant="h6" className="text-blue-800">Start Date</Typography>
                    <Typography>{event?.start_date ? new Date(event.start_date).toLocaleDateString() : "N/A"}</Typography>
                  </div>

                  <div className="space-y-2">
                    <Typography variant="h6" className="text-blue-800">End Date</Typography>
                    <Typography>{event?.end_date ? new Date(event.end_date).toLocaleDateString() : "N/A"}</Typography>
                  </div>
                </div>
              </TabPanel>


              <TabPanel value="conveners">
                <div className="mb-6 flex flex-col md:flex-row md:items-center md:space-x-4 space-y-3 md:space-y-0">
                  <div className="md:w-1/3">
                    <Select label="Select Category" value={categoryToAdd} onChange={(val) => setCategoryToAdd(val)}>
                      {categories.map((cat) => (
                        <Option key={cat} value={cat}>{cat}</Option>
                      ))}
                    </Select>
                  </div>

                  <div className="md:w-1/3">
                    <Select label="Select Judge" value={judgeToAdd} onChange={(val) => setJudgeToAdd(val)}>
                      {judges.map((j) => (
                        <Option key={j.userid} value={j.userid}>
                          {j.firstname} {j.lastname} ({j.email})
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="flex-grow flex justify-end gap-2">
                    <Button color="green" onClick={handleAddConvener}>+ Add Convener</Button>
                    <Button color="blue" onClick={handleAutoAllocate} loading={loadingConveners}>Auto Allocate Conveners</Button>
                    <Button color="red" onClick={handleRetryRejected} disabled={!conveners.some(c => c.accepted === false)} loading={loadingConveners}>Retry Rejected</Button>
                  </div>
                </div>

                <div className="max-h-[70vh] overflow-y-auto space-y-4 pr-2">
                  {categories.map((cat) => {
                    const catConveners = conveners.filter((c) => c.category === cat);
                    return (
                      <Card key={cat} className="border p-4 bg-white">
                        <div className="sticky top-0 bg-white z-10 py-2 border-b mb-2 shadow-sm">
                          <Typography variant="h6" className="text-blue-700">{cat}</Typography>
                        </div>

                        {catConveners.length > 0 ? (
                          <ul className="list-disc pl-5">
                            {catConveners.map((c) => (
                              <li key={c.userid} className="flex justify-between items-center">
                                <span>{c.firstname || c.name} {c.lastname || c.surname} ({c.email})</span>
                                {c.accepted === true && <Typography color="green" className="font-bold">Accepted</Typography>}
                                {c.accepted === false && <Typography color="red" className="font-bold">Rejected</Typography>}
                                {c.accepted === null && <Typography color="green" className="font-bold">Appointed</Typography>}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <Typography color="gray">No convener assigned.</Typography>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </TabPanel>


              <TabPanel value="judges">
                <Input
                  label="Search Judges"
                  value={judgeSearch}
                  onChange={(e) => setJudgeSearch(e.target.value)}
                  className="mb-8"
                />

                {/* Auto Allocation Button */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
                  <Typography variant="h5" color="blue-gray">Judges and Assigned Projects</Typography>
                  <div className="flex gap-2 mt-4">
                    <Select label="Select Judge" onChange={(val) => setJudgeToAdd(val)}>
                      {judges.map((j) => (
                        <Option key={j.userid} value={j.userid}>
                          {j.firstname} {j.lastname}
                        </Option>
                      ))}
                    </Select>
                    <Select label="Select Project" onChange={(val) => setProjectToAssign(val)}>
                      {projects
                        .filter((p) => !judges.some((j) => j.projects?.some((pj) => pj.projectid === p.projectid)))
                        .map((p) => (
                          <Option key={p.projectid} value={p.projectid}>
                            {p.projectname}
                          </Option>
                        ))}
                    </Select>
                    <Button onClick={handleAssignProject} color="green">Assign Project</Button>
                    <Button onClick={handleAllocateProjects} color="blue" loading={loadingProjects}>
                      Auto Allocate
                    </Button>
                  </div>
                </div>

                {/* Judges List */}
                <div className="grid gap-4">
                  {filteredJudges.map((j) => (
                    <div key={j.userid} className="border border-gray-300 rounded-lg shadow-sm bg-white">
                      <details className="p-4 open:bg-blue-50 open:shadow-md rounded-lg">
                        <summary className="cursor-pointer font-medium text-blue-800 flex justify-between items-center">
                          <span>
                            {j.firstname} {j.lastname} (<span className="text-sm text-blue-600">{j.email}</span>)
                          </span>
                          <span className="text-sm text-gray-500">
                            {j.projects?.length || 0} Project{j.projects?.length !== 1 ? "s" : ""}
                          </span>
                        </summary>
                        <div className="mt-4">
                          {j.projects && j.projects.length > 0 ? (
                            <table className="w-full text-sm border-t mt-2">
                              <thead className="text-left bg-blue-100">
                                <tr>
                                  <th className="p-2">Project ID</th>
                                  <th className="p-2">Project Name</th>
                                  <th className="p-2">Status</th>
                                  <th className="p-2">Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {j.projects.map((proj) => (
                                  <tr key={proj.projectid} className="hover:bg-blue-50 border-b">
                                    <td className="p-2">{proj.projectid}</td>
                                    <td className="p-2">{proj.projectname}</td>
                                    <td className="p-2">
                                      <span className={`px-2 py-1 text-xs rounded-full ${
                                        proj.status
                                      }`}>
                                        {proj.status}
                                      </span>
                                    </td>
                                    <td className="p-2">
                                      <Button
                                        size="sm"
                                        variant="text"
                                        color="red"
                                        onClick={() => handleRemoveProject(j.userid, proj.projectid)}
                                      >
                                        Remove
                                      </Button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <Typography color="gray" className="mt-2">
                              No projects assigned.
                            </Typography>
                          )}
                        </div>
                      </details>
                    </div>
                  ))}
                </div>
              </TabPanel>




              <TabPanel value="projects">
                <Projects />
              </TabPanel>
            </TabsBody>
          </Tabs>
        </CardBody>
      </Card>
    </div>
  );
};

export default EventDetails;
