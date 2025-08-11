import {
  Card,
  CardHeader,
  CardBody,
  Input,
  Textarea,
  Button,
  Typography,
  Select,
  Option,
} from "@material-tailwind/react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export function AddProject() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    learnerName: "",
    projectName: "",
    projectDescription: "",
    projectCategory: "",
    projectFile: null,
  });

  console.log("Initial formData:", formData.learnerName);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "projectFile") {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!formData.learnerName || !formData.projectName || !formData.projectCategory) {
      alert("Please fill in all required fields marked with *.");
      return;
    }

    // Prepare form data to send (assuming backend expects FormData for file upload)
    const data = new FormData();
    data.append("learnerName", formData.learnerName);
    data.append("projectName", formData.projectName);
    data.append("projectDescription", formData.projectDescription);
    data.append("projectCategory", formData.projectCategory);
    if (formData.projectFile) data.append("projectFile", formData.projectFile);

    try {
      const res = await fetch("/api/student/create/project", {
        method: "POST",
        body: data,
      });

      if (res.ok) {
        alert("Project created successfully!");
        navigate("/projects");
      } else {
        alert("Failed to create project.");
      }
    } catch (err) {
      console.error(err);
      alert("Error submitting form.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-black to-blue-900 text-white p-8">
      <div className="container mx-auto max-w-3xl">
      <div className="mb-4 flex justify-end">
          <Button
            variant="text"
            color="white"
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-md border border-white hover:bg-white hover:text-black"
          >
            &larr; Back
          </Button>
        </div>
        <Card className="w-full max-w-3xl mx-auto shadow-lg border border-gray-700 bg-black/60 rounded-lg">
          <CardHeader floated={false} shadow={false} className="bg-gradient-to-r from-black to-blue-900 text-white p-8 rounded-t-lg">
            <Typography variant="h4" className="font-bold text-white">
              Add Project
            </Typography>
            <Typography className="text-gray-300 mt-1">Fill in the details of your project</Typography>
          </CardHeader>
          <CardBody className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Typography variant="h6" className="text-gray-300 mb-2 font-semibold">
                  Learner Name *
                </Typography>
                <Input
                  name="learnerName"
                  size="lg"
                  placeholder="Enter learner's name"
                  value={formData.learnerName}
                  onChange={handleChange}
                  className="bg-gray-800 text-white border-gray-700 focus:border-blue-500 rounded-md"
                  required
                />
              </div>

              <div>
                <Typography variant="h6" className="text-gray-300 mb-2 font-semibold">
                  Project Name *
                </Typography>
                <Input
                  name="projectName"
                  size="lg"
                  placeholder="Enter project name"
                  value={formData.projectName}
                  onChange={handleChange}
                  className="bg-gray-800 text-white border-gray-700 focus:border-blue-500 rounded-md"
                  required
                />
              </div>

              <div>
                <Typography variant="h6" className="text-gray-300 mb-2 font-semibold">
                  Project Description
                </Typography>
                <Textarea
                  name="projectDescription"
                  rows={4}
                  placeholder="Describe the project..."
                  value={formData.projectDescription}
                  onChange={handleChange}
                  className="bg-gray-800 text-white border-gray-700 focus:ring-blue-500 rounded-md"
                />
              </div>

              <div>
                <Typography variant="h6" className="text-gray-300 mb-2 font-semibold">
                  Project Documentation (PDF)
                </Typography>
                <input
                  type="file"
                  name="projectFile"
                  accept="application/pdf"
                  onChange={handleChange}
                  className="file:mr-4 file:py-1 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-blue-gray-50 file:text-blue-gray-700 hover:file:bg-blue-gray-100 rounded-md"
                />
              </div>

              <div>
                <Typography variant="h6" className="text-gray-300 mb-2 font-semibold">
                  Project Category *
                </Typography>
                <Select
                  name="projectCategory"
                  value={formData.projectCategory}
                  onChange={(value) => setFormData((prev) => ({ ...prev, projectCategory: value }))}
                  label="Select category"
                  className="bg-gray-800 text-white border-gray-700 focus:border-blue-500 rounded-md"
                  required
                >
                  <Option value="">Select a field</Option>
                  <Option value="agricultural sciences">AGRICULTURAL SCIENCES (AGR)</Option>
                  <Option value="animal sciences">ANIMAL SCIENCES (ANI)</Option>
                  <Option value="biomedical and medical sciences">BIOMEDICAL AND MEDICAL SCIENCES (BIO)</Option>
                  <Option value="chemistry and biochemistry">CHEMISTRY AND BIOCHEMISTRY (CHB)</Option>
                  <Option value="computer sciences and software development">COMPUTER SCIENCES AND SOFTWARE DEVELOPMENT (COM)</Option>
                  <Option value="earth sciences">EARTH SCIENCES (EAR)</Option>
                  <Option value="energy">ENERGY (ENP)</Option>
                  <Option value="engineering">ENGINEERING (ENG)</Option>
                  <Option value="environmental studies">ENVIRONMENTAL STUDIES (EVS)</Option>
                  <Option value="mathematics">MATHEMATICS (MAT)</Option>
                  <Option value="plant sciences">PLANT SCIENCES (PLA)</Option>
                  <Option value="physics, astronomy & space sciences">PHYSICS, ASTRONOMY & SPACE SCIENCES (PHY)</Option>
                  <Option value="social sciences">SOCIAL SCIENCES (SOC)</Option>
   
                </Select>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outlined" color="white" onClick={() => navigate(-1)} className="border-white text-white hover:bg-white hover:text-black rounded-md">
                  Cancel
                </Button>
                <Button type="submit" color="blue" className="bg-blue-600 hover:bg-blue-700 rounded-md">
                  Submit Project
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export default AddProject;
