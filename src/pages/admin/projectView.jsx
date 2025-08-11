import React, { useEffect, useState, useMemo } from "react";
import { Spinner, Typography, Button, Card, CardBody } from "@material-tailwind/react";
import { ChevronUpIcon, ChevronDownIcon } from "@heroicons/react/24/solid";
import { useParams } from "react-router-dom";

export default function Projects() {
  const { eventid } = useParams();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for viewing project details
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [projectJudges, setProjectJudges] = useState([null]);
  const [loadingJudges, setLoadingJudges] = useState(false);


  // Filters
  const [typeFilter, setTypeFilter] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [sortField, setSortField] = useState("timeregistered");
  const [sortOrder, setSortOrder] = useState("desc");

 const fetchProjects = async () => {
  setLoading(true);
  try {
    const query = new URLSearchParams();
    if (typeFilter) query.append("type", typeFilter);
    if (regionFilter) query.append("region", regionFilter);

    const res = await fetch(`/api/projects/event/${eventid}?${query.toString()}`);
    const data = await res.json();

    if (!res.ok) throw new Error(data.message);

    // Fetch marksheet data in parallel for projects that have assignedmarksheetid
    const projectsWithMarksheets = await Promise.all(
      data.projects.map(async (proj) => {
        if (proj.assignedmarksheetid) {
          console.log(proj)
         // const marksheetRes = await fetch(`/api/marksheets/${proj.assignedmarksheetid}`);
          const marksheetRes = await fetch(`/api/marksheets/708`);
          const marksheetData = await marksheetRes.json();
         
          return { ...proj, marksheetData };
        }
        return proj;
      })
    );

    setProjects(projectsWithMarksheets);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchProjects();
  }, [typeFilter, regionFilter]);

  const upgradeLevel = async (projectid) => {
    try {
      const res = await fetch(`/api/projects/level/${projectid}`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setProjects((prev) =>
        prev.map((p) => (p.projectid === projectid ? { ...p, event_type: data.nextLevel } : p))
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const sortedProjects = useMemo(() => {
    const sorted = [...projects];
    sorted.sort((a, b) => {
      const aVal = sortField === "timeregistered" ? new Date(`1970-01-01T${a[sortField]}`) : a[sortField];
      const bVal = sortField === "timeregistered" ? new Date(`1970-01-01T${b[sortField]}`) : b[sortField];

      return sortOrder === "asc" ? (aVal > bVal ? 1 : -1) : aVal < bVal ? 1 : -1;
    });
    return sorted;
  }, [projects, sortField, sortOrder]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const uniqueRegions = useMemo(() => {
    return Array.from(new Set(projects.map((p) => p.event_region)));
  }, [projects]);

  const handleProjectView = (projectid) => {
    if (selectedProjectId === projectid) {
      setSelectedProjectId(null);
    } else {
      setSelectedProjectId(projectid);
      fetchProjectJudges(projectid);
    }
  };
  

  // Fetch judges for the selected project
  const fetchProjectJudges = async (projectid) => {
    setLoadingJudges(true);
    try {
      const res = await fetch(`/api/project-judges/get/results/${projectid}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setProjectJudges(data.judges);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingJudges(false);
    }
  };

  return (
    <div className="p-6">
      
      <div className="mb-4 flex row gap-auto items-center justify-between">
        <Typography variant="h5" className="font-bold">Projects for Event {eventid}</Typography>

        <div className="mb-4 flex flex-wrap gap-4">
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="p-2 border rounded">
            <option value="">All Levels</option>
            <option value="district">District</option>
            <option value="regional">Regional</option>
            <option value="international">International</option>
          </select>
          {/* <select value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} className="p-2 border rounded">
            <option value="">All Regions</option>
            {uniqueRegions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select> */}
        </div>
      </div>
      <Card>
        <CardBody>
          {loading ? (
            <Spinner />
          ) : error ? (
            <Typography color="red">{error}</Typography>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-blue-900 text-sm text-white text-left">
                    {["Project", "Badge", "Total Score", "Registered", "Action"].map((head, i) => (
                      <th key={i} className="p-3 cursor-pointer" onClick={() => handleSort(head.toLowerCase())}>
                        <div className="flex items-center gap-1">
                          {head}
                          {sortField === head.toLowerCase() && (
                            sortOrder === "asc" ? <ChevronUpIcon className="w-4" /> : <ChevronDownIcon className="w-4" />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedProjects.map((p) => (
                    <tr onClick={() => handleProjectView(p.projectid)} key={p.projectid} className="border-t hover:bg-gray-50">
                      <td className="p-3 font-medium">{p.projectname}</td>
                      <td className="p-3 capitalize">{p.badge}</td>
                      <td className="p-3">{p.marksheetData?.totalscore || 0}</td>
                      <td className="p-3">{p.timeregistered}</td>
                      <td className="p-3">
                        <Button
                          size="sm"
                         onClick={(e) => {
                              e.stopPropagation();
                              upgradeLevel(p.projectid);
                            }}

                          disabled={p.event_type === "international"}
                        >
                          Upgrade
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
              {sortedProjects.length === 0 && (
                <Typography className="text-center py-6">No projects found.</Typography>
              )}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
