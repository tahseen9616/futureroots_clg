import React, { useEffect, useState } from "react";
import { GetUserQuery, updateProfile } from "../../api/user";
import { 
  TextField, 
  Button, 
  Card, 
  CardContent, 
  Typography, 
  Avatar, 
  Grid, 
  Box, 
  Divider, 
  IconButton,
  InputAdornment
} from "@mui/material";
import { 
  Edit as EditIcon, 
  Save as SaveIcon, 
  Cancel as CancelIcon,
  Visibility,
  VisibilityOff,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Class as ClassIcon,
  Security as SecurityIcon
} from "@mui/icons-material";
import toast from "react-hot-toast";
import Loading from "../Loading";

const Profile = () => {
  const { data: user, isLoading } = GetUserQuery();
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    classname: "",
    phonenumber: "",
    password: ""
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        classname: user.classname || "",
        phonenumber: user.phonenumber || "",
        password: ""
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      const payload = { ...formData };
      if (!payload.password) delete payload.password; // Don't send empty password

      const res = await updateProfile(payload);
      if (res.success) {
        toast.success("Profile updated successfully!");
        setIsEditing(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update profile");
    }
  };

  if (isLoading) return <Loading />;

  return (
    <Box sx={{ p: 4, maxWidth: 800, mx: "auto" }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: "bold", color: "#2e7d32" }}>
        My Profile
      </Typography>

      <Card sx={{ borderRadius: 4, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
        <Box sx={{ height: 120, bgcolor: "#e8f5e9" }} />
        <CardContent sx={{ pt: 0 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", mt: -6, mb: 4 }}>
            <Avatar 
              sx={{ 
                width: 120, 
                height: 120, 
                border: "4px solid white", 
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                bgcolor: "#4caf50",
                fontSize: "3rem"
              }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
            {!isEditing ? (
              <Button 
                startIcon={<EditIcon />} 
                variant="contained" 
                color="success"
                onClick={() => setIsEditing(true)}
              >
                Edit Profile
              </Button>
            ) : (
              <Box>
                <Button 
                  startIcon={<CancelIcon />} 
                  variant="outlined" 
                  color="error" 
                  sx={{ mr: 1 }}
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
                <Button 
                  startIcon={<SaveIcon />} 
                  variant="contained" 
                  color="success"
                  onClick={handleUpdate}
                >
                  Save Changes
                </Button>
              </Box>
            )}
          </Box>

          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <PersonIcon sx={{ mr: 2, color: "text.secondary" }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" color="text.secondary">Full Name</Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      variant="standard"
                      size="small"
                    />
                  ) : (
                    <Typography variant="body1" fontWeight="500">{user?.name}</Typography>
                  )}
                </Box>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <EmailIcon sx={{ mr: 2, color: "text.secondary" }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" color="text.secondary">Email Address</Typography>
                  <Typography variant="body1" fontWeight="500">{user?.email}</Typography>
                  <Typography variant="caption" color="text.disabled">(Email cannot be changed)</Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <PhoneIcon sx={{ mr: 2, color: "text.secondary" }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" color="text.secondary">Phone Number</Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      name="phonenumber"
                      value={formData.phonenumber}
                      onChange={handleChange}
                      variant="standard"
                      size="small"
                    />
                  ) : (
                    <Typography variant="body1" fontWeight="500">{user?.phonenumber}</Typography>
                  )}
                </Box>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <ClassIcon sx={{ mr: 2, color: "text.secondary" }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" color="text.secondary">Class / Department</Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      name="classname"
                      value={formData.classname}
                      onChange={handleChange}
                      variant="standard"
                      size="small"
                    />
                  ) : (
                    <Typography variant="body1" fontWeight="500">{user?.classname}</Typography>
                  )}
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" sx={{ mb: 2, display: "flex", alignItems: "center" }}>
                <SecurityIcon sx={{ mr: 1 }} /> Security
              </Typography>
              <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="caption" color="text.secondary">Role</Typography>
                    <Box sx={{ 
                      display: "inline-block", 
                      px: 1.5, 
                      py: 0.5, 
                      borderRadius: 1, 
                      bgcolor: user?.role === "mentor" ? "#e3f2fd" : "#f1f8e9",
                      color: user?.role === "mentor" ? "#1976d2" : "#388e3c",
                      fontSize: "0.75rem",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      ml: 2
                    }}>
                      {user?.role}
                    </Box>
                  </Box>
                </Grid>
                {isEditing && (
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="New Password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
                      helperText="Leave blank to keep current password"
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => setShowPassword(!showPassword)}>
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                )}
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Profile;