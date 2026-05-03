import React from "react";
import { GetMentorCoursesQuery } from "../../api/course";
import Loading from "../Loading";
import Error from "../Error";
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardMedia, 
  CardContent,
  Chip,
  Button,
  Stack,
  IconButton
} from "@mui/material";
import { 
  Class as ClassIcon, 
  AddCircle as AddIcon,
  LibraryBooks as CourseIcon,
  Edit as EditIcon,
  MoreVert as MoreIcon,
  Download as DownloadIcon
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

function MentorCourses() {
  const { data: courses, isLoading, isError } = GetMentorCoursesQuery();
  const navigate = useNavigate();

  if (isLoading) return <Loading />;
  if (isError) return <Error />;

  // Group courses by class name
  const groupedCourses = courses?.reduce((acc, course) => {
    const className = course.class.name;
    if (!acc[className]) acc[className] = [];
    acc[className].push(course);
    return acc;
  }, {});

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{ mb: 6, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" sx={{ color: "#1b5e20" }}>
            Curriculum Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your courses organized by class levels.
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          color="success" 
          startIcon={<AddIcon />}
          onClick={() => navigate("/mentor/createcourse")}
          sx={{ borderRadius: 3, px: 3, py: 1 }}
        >
          Add New Course
        </Button>
      </Box>

      {groupedCourses && Object.keys(groupedCourses).length > 0 ? (
        Object.entries(groupedCourses).map(([className, classCourses]) => (
          <Box key={className} sx={{ mb: 6 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
              <ClassIcon color="primary" />
              <Typography variant="h5" fontWeight="bold">
                {className}
              </Typography>
              <Chip label={`${classCourses.length} Courses`} size="small" variant="outlined" />
              <Button 
                size="small" 
                startIcon={<AddIcon />} 
                sx={{ ml: 2 }}
                onClick={() => navigate("/mentor/createcourse", { state: { defaultClass: className } })}
              >
                Add to this class
              </Button>
            </Box>
            
            <Grid container spacing={3}>
              {classCourses.map((course) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={course.id}>
                  <Card sx={{ 
                    height: "100%", 
                    display: "flex", 
                    flexDirection: "column", 
                    borderRadius: 4,
                    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
                    transition: "transform 0.2s",
                    "&:hover": { transform: "translateY(-5px)" }
                  }}>
                    <CardMedia
                      component="img"
                      height="140"
                      image={course.img || "https://images.unsplash.com/photo-1497633762265-9d179a990aa6"}
                      alt={course.name}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom noWrap sx={{ maxWidth: "80%" }}>
                          {course.name}
                        </Typography>
                        <IconButton size="small" onClick={() => navigate(`/mentor/editcourse/${course.id}`)}>
                          <EditIcon fontSize="small" color="primary" />
                        </IconButton>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        minHeight: 60
                      }}>
                        {course.description}
                      </Typography>
                      
                      {course.fileUrl && (
                        <Button 
                          size="small" 
                          variant="outlined"
                          color="info"
                          startIcon={<DownloadIcon />} 
                          sx={{ mt: 2, borderRadius: 2 }}
                          href={course.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Download Resources
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        ))
      ) : (
        <Paper sx={{ p: 10, textAlign: "center", borderRadius: 4, bgcolor: "#f9f9f9" }}>
          <CourseIcon sx={{ fontSize: 60, color: "text.disabled", mb: 2 }} />
          <Typography variant="h6" color="text.secondary">You haven't created any courses yet.</Typography>
          <Button 
            variant="outlined" 
            sx={{ mt: 2 }} 
            onClick={() => navigate("/mentor/createcourse")}
          >
            Create Your First Course
          </Button>
        </Paper>
      )}
    </Box>
  );
}

export default MentorCourses;
