import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCourse } from "../../api/course";
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  Paper, 
  Stack, 
  Alert,
  Breadcrumbs,
  Link,
  CircularProgress
} from "@mui/material";
import { 
  NavigateNext as NavigateNextIcon,
  CloudUpload as UploadIcon,
  Save as SaveIcon
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";

function CreateCourse() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: "",
    classname: location.state?.defaultClass || "",
    description: "",
    img: "",
    fileUrl: ""
  });

  const mutation = useMutation({
    mutationFn: createCourse,
    onSuccess: () => {
      toast.success("Course created successfully!");
      queryClient.invalidateQueries(["mentor-courses"]);
      navigate("/mentor/courses");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create course");
    }
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.classname || !formData.description) {
      toast.error("Please fill in all required fields");
      return;
    }
    mutation.mutate(formData);
  };

  return (
    <Box sx={{ p: 4, maxWidth: 800, mx: "auto" }}>
      <Breadcrumbs 
        separator={<NavigateNextIcon fontSize="small" />} 
        sx={{ mb: 3 }}
      >
        <Link 
          underline="hover" 
          color="inherit" 
          href="#" 
          onClick={(e) => { e.preventDefault(); navigate("/mentor/courses"); }}
        >
          Courses
        </Link>
        <Typography color="text.primary">Create New Course</Typography>
      </Breadcrumbs>

      <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: "1px solid #eee" }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: "#2e7d32" }}>
          Launch New Course
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Fill in the details below to publish a new course for your students.
        </Typography>

        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField
              label="Course Title"
              name="name"
              fullWidth
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Advanced English Speaking"
            />

            <TextField
              label="Target Class"
              name="classname"
              fullWidth
              required
              value={formData.classname}
              onChange={handleChange}
              placeholder="e.g., Class 10"
              helperText="Enter the class name (e.g., Class 10, 12th Grade)"
            />

            <TextField
              label="Course Image URL"
              name="img"
              fullWidth
              value={formData.img}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              helperText="Provide a URL for the course thumbnail"
            />

            <TextField
              label="Course File URL (Downloadable)"
              name="fileUrl"
              fullWidth
              value={formData.fileUrl}
              onChange={handleChange}
              placeholder="https://example.com/notes.pdf"
              helperText="Provide a link for students to download course materials (PDF, Doc, etc.)"
            />

            <TextField
              label="Course Description"
              name="description"
              fullWidth
              required
              multiline
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what students will learn in this course..."
            />

            <Box sx={{ pt: 2, display: "flex", gap: 2 }}>
              <Button
                type="submit"
                variant="contained"
                color="success"
                size="large"
                disabled={mutation.isLoading}
                startIcon={mutation.isLoading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                sx={{ px: 4, borderRadius: 2 }}
              >
                {mutation.isLoading ? "Publishing..." : "Publish Course"}
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate("/mentor/courses")}
                sx={{ px: 4, borderRadius: 2 }}
              >
                Cancel
              </Button>
            </Box>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}

export default CreateCourse;
