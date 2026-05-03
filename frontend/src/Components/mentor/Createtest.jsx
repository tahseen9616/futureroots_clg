import React, { useState } from "react";
import { createTest } from "../../api/test";
import { Button, TextField } from "@mui/material";
import toast from "react-hot-toast";
import Leftbar from "../Leftbar";
import { Link } from "react-router-dom";

function CreateTest() {
  const [testInfo, setTestInfo] = useState({
    title: "",
    description: "",
    subjectname: "",
    classname: "",
    testLink: "",
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setTestInfo((prevTestInfo) => ({
      ...prevTestInfo,
      [name]: value,
    }));
  };

  const createTestHandler = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...testInfo,
        assetUrl: [testInfo.testLink]
      };
      const response = await createTest(payload);

      if (response.success) {
        toast.success("Test created successfully");

        setTestInfo({
          title: "",
          description: "",
          subjectname: "",
          classname: "",
          testLink: "",
        });
      } else {
        toast.error("Failed to create test");
      }
    } catch (error) {
      console.error("Error creating test:", error);
      toast.error("Error creating test: " + error.message);
    }
  };

  return (
      <div className="base-container py-[5vh] ">
        <h1 className="text-3xl  font-merri ">Create a Test</h1>
        <div className="base-container py-[5vh] w-3/4 ">
        <form className="font-comf">
          <TextField
            name="title"
            label="Test Name"
            value={testInfo.title}
            onChange={handleInputChange}
            fullWidth
            required
            margin="normal"
          />
          <TextField
            name="description"
            label="Description"
            value={testInfo.description}
            onChange={handleInputChange}
            fullWidth
            multiline
            rows={2}
            margin="normal"
          />
          <TextField
            name="testLink"
            label="Test Link (e.g. Google Form Link)"
            value={testInfo.testLink}
            onChange={handleInputChange}
            fullWidth
            required
            placeholder="https://forms.gle/..."
            margin="normal"
          />
          <div className="flex gap-4">
            <TextField
              name="subjectname"
              label="Subject"
              value={testInfo.subjectname}
              onChange={handleInputChange}
              fullWidth
              required
              margin="normal"
            />
            <TextField
              name="classname"
              label="Class"
              value={testInfo.classname}
              onChange={handleInputChange}
              fullWidth
              required
              margin="normal"
            />
          </div>
          <button
            onClick={createTestHandler}
            className="primary-btn text-md mt-6"
          >
            Create Test
          </button>
        </form>
        </div>
      </div>
  
  );
}

export default CreateTest;
