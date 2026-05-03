import React, { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCourse, GetMentorCoursesQuery } from "../../api/course";
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  Paper, 
  Stack, 
  CircularProgress,
  Breadcrumbs,
  Link
} from "@mui/material";
import { 
  NavigateNext as NavigateNextIcon,
  Save as SaveIcon,
  ArrowBack as BackIcon
} from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";

function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  // Get existing courses to find the one we're editing
  const { data: courses, isLoading: isCoursesLoading } = GetMentorCoursesQuery();
  
  const [formData, setFormData] = useState({
    name: "",
    classname: "",
    description: "",
    img: "",
    fileUrl: ""
  });

  useEffect(() => {
    if (courses && id) {
      const courseToEdit = courses.find(c => c.id === id);
      if (courseToEdit) {
        setFormData({
          name: courseToEdit.name,
          classname: courseToEdit.class.name,
          description: courseToEdit.description,
          img: courseToEdit.img,
          fileUrl: courseToEdit.fileUrl || ""
        });
      }
    }
  }, [courses, id]);

  const mutation = useMutation({
    mutationFn: updateCourse,
    onSuccess: () => {
      toast.success("Course updated successfully!");
      queryClient.invalidateQueries(["mentor-courses"]);
      navigate("/mentor/courses");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update course");
    }
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({ id, ...formData });
  };

  if (isCoursesLoading) return <CircularProgress />;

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
        <Typography color="text.primary">Edit Course</Typography>
      </Breadcrumbs>

      <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: "1px solid #eee" }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: "#1976d2" }}>
          Edit Course Details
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
            />

            <TextField
              label="Target Class"
              name="classname"
              fullWidth
              required
              value={formData.classname}
              onChange={handleChange}
              helperText="e.g., Class 10"
            />

            <TextField
              label="Course Image URL"
              name="img"
              fullWidth
              value={formData.img}
              onChange={handleChange}
            />

            <TextField
              label="Course File URL (Downloadable)"
              name="fileUrl"
              fullWidth
              value={formData.fileUrl}
              onChange={handleChange}
              helperText="Provide a link for students to download course materials"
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
            />

            <Box sx={{ pt: 2, display: "flex", gap: 2 }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                disabled={mutation.isLoading}
                startIcon={mutation.isLoading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                sx={{ px: 4, borderRadius: 2 }}
              >
                {mutation.isLoading ? "Saving..." : "Save Changes"}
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

export default EditCourse;
