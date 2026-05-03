import React, { useEffect, useState } from "react";
import {
  getMentorMeetingsQuery,
  updateMeetingMentor,
  deleteMeeting,
} from "../../api/meetings";
import { format } from "date-fns";
import { 
  Button, 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Chip, 
  Divider,
  Stack,
  Grid,
  TextField
} from "@mui/material";
import {
  Event as EventIcon,
  Person as PersonIcon,
  Notes as NotesIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  AccessTime as AccessTimeIcon,
  Link as LinkIcon,
  VideoCall as VideoCallIcon
} from "@mui/icons-material";
import toast from "react-hot-toast";
import Loading from "../Loading";
import Error from "../Error";

function Meetings() {
  const { data, isLoading, isError, refetch } = getMentorMeetingsQuery();
  const [meetings, setMeetings] = useState([]);
  const [meetingLinks, setMeetingLinks] = useState({});

  useEffect(() => {
    if (data) {
      setMeetings(data);
    }
  }, [data]);

  const handleLinkChange = (id, value) => {
    setMeetingLinks({ ...meetingLinks, [id]: value });
  };

  const handleConfirm = async (meetingId) => {
    const link = meetingLinks[meetingId];
    if (!link) {
      return toast.error("Please provide a Google Meet link first!");
    }
    try {
      await updateMeetingMentor(meetingId, link);
      toast.success("Meeting confirmed with link!");
      refetch();
    } catch (error) {
      toast.error("Failed to confirm meeting");
    }
  };

  const handleCancel = async (meetingId) => {
    if (window.confirm("Are you sure you want to cancel/reject this meeting request?")) {
      try {
        await deleteMeeting(meetingId);
        toast.success("Meeting request removed");
        refetch();
      } catch (error) {
        toast.error("Failed to remove meeting request");
      }
    }
  };

  if (isError) return <Error />;
  if (isLoading) return <Loading />;

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: "bold", display: "flex", alignItems: "center" }}>
        <EventIcon sx={{ mr: 2, fontSize: 40 }} />
        Mentor Dashboard: Meetings ({meetings?.length})
      </Typography>

      <Stack spacing={3}>
        {meetings?.length > 0 ? (
          meetings.map((meeting) => (
            <Card 
              key={meeting.id} 
              sx={{ 
                borderRadius: 3, 
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                borderLeft: `6px solid ${meeting.status === "confirmed" ? "#4caf50" : "#ff9800"}`,
                bgcolor: meeting.status === "confirmed" ? "#f1f8e9" : "#fff3e0"
              }}
            >
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                  <Box>
                    <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                      <PersonIcon sx={{ mr: 1, color: "text.secondary" }} />
                      <Typography variant="h6" fontWeight="bold">
                        {meeting.host.name}
                      </Typography>
                      <Chip 
                        label={meeting.status.toUpperCase()} 
                        size="small" 
                        color={meeting.status === "confirmed" ? "success" : "warning"}
                        sx={{ ml: 2, fontWeight: "bold" }}
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      Meeting ID: {meeting.id}
                    </Typography>
                  </Box>

                  <Box sx={{ minWidth: 250, textAlign: "right" }}>
                    {meeting.status === "confirmed" ? (
                      <Stack spacing={1} alignItems="flex-end">
                        <Button 
                          startIcon={<VideoCallIcon />} 
                          variant="contained" 
                          color="primary"
                          href={meeting.link}
                          target="_blank"
                          sx={{ mb: 1 }}
                        >
                          Join Meeting
                        </Button>
                        <Button 
                          startIcon={<CancelIcon />} 
                          variant="outlined" 
                          color="error"
                          size="small"
                          onClick={() => handleCancel(meeting.id)}
                        >
                          Cancel Meeting
                        </Button>
                      </Stack>
                    ) : (
                      <Stack spacing={2}>
                        <TextField
                          label="Google Meet Link"
                          placeholder="https://meet.google.com/..."
                          size="small"
                          value={meetingLinks[meeting.id] || ""}
                          onChange={(e) => handleLinkChange(meeting.id, e.target.value)}
                          InputProps={{
                            startAdornment: <LinkIcon sx={{ mr: 1, color: "text.secondary", fontSize: 20 }} />
                          }}
                        />
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button 
                            startIcon={<CancelIcon />} 
                            variant="outlined" 
                            color="error"
                            onClick={() => handleCancel(meeting.id)}
                          >
                            Reject
                          </Button>
                          <Button 
                            startIcon={<CheckCircleIcon />} 
                            variant="contained" 
                            color="success"
                            onClick={() => handleConfirm(meeting.id)}
                          >
                            Accept
                          </Button>
                        </Stack>
                      </Stack>
                    )}
                  </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" sx={{ display: "flex", alignItems: "center", mb: 1, color: "text.secondary" }}>
                      <NotesIcon sx={{ mr: 1, fontSize: 18 }} /> Student's Request
                    </Typography>
                    <Typography variant="body1" sx={{ fontStyle: "italic", bgcolor: "white", p: 2, borderRadius: 2, border: "1px solid #eee" }}>
                      "{meeting.notes}"
                    </Typography>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" sx={{ display: "flex", alignItems: "center", mb: 1, color: "text.secondary" }}>
                      <AccessTimeIcon sx={{ mr: 1, fontSize: 18 }} /> Proposed Slots
                    </Typography>
                    <Stack spacing={1}>
                      {meeting?.dates?.map((date, index) => (
                        <Box 
                          key={index} 
                          sx={{ 
                            p: 1, 
                            borderRadius: 1, 
                            bgcolor: "white", 
                            border: "1px solid #eee",
                            display: "flex",
                            alignItems: "center"
                          }}
                        >
                          <AccessTimeIcon sx={{ mr: 1, fontSize: 16, color: "primary.main" }} />
                          {format(new Date(date.date), "eeee, MMM do 'at' HH:mm")}
                        </Box>
                      ))}
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))
        ) : (
          <Box sx={{ textAlign: "center", py: 10 }}>
            <EventIcon sx={{ fontSize: 60, color: "text.disabled", mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No meeting requests found.
            </Typography>
          </Box>
        )}
      </Stack>
    </Box>
  );
}

export default Meetings;
