import React from "react";
import { Button, Stack } from "@mui/material";
import { deleteMeeting } from "../../api/meetings";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import DeleteIcon from "@mui/icons-material/Delete";
import VideoCallIcon from "@mui/icons-material/VideoCall";

function BookedMeeting({ id, notes, name, status, dates, email, phonenumber, link }) {
  const queryClient = useQueryClient();

  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };

  const mutation = useMutation({
    mutationFn: (meetingId) => deleteMeeting(meetingId),
    onSuccess: () => {
      toast.success("Meeting canceled successfully");
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
    },
    onError: (error) => {
      toast.error("Failed to cancel meeting");
      console.error(error);
    },
  });

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to cancel this meeting?")) {
      mutation.mutate(id);
    }
  };

  return (
    <div className="bg-stone-300 m-10 w-96 p-5 h-full flex flex-col justify-center items-baseline rounded-md shadow-lg relative">
      <div className="text-xl font-bold mb-1">{name}</div>
      <div className="text-sm text-gray-600 mb-1">{email}</div>
      <div className="text-sm text-gray-600 mb-3">{phonenumber}</div>
      
      <div className={`text-lg font-semibold mb-2 ${
        status === "confirmed" ? "text-green-600" : "text-orange-500"
      }`}>
        Status: {status}
      </div>

      <div className="mb-4 w-full">
        <h3 className="font-bold text-sm text-gray-600 mb-1">Proposed Dates:</h3>
        <div className="flex flex-wrap gap-2">
          {dates?.map((d, index) => (
            <div key={index} className="bg-white/50 px-3 py-1 rounded text-xs border border-gray-400">
              {new Date(d.date).toLocaleDateString("en-US", options)}
            </div>
          ))}
        </div>
      </div>

      <h3 className="font-bold text-sm text-gray-600 mb-1">Your Note:</h3>
      <h1 className="text-gray-700 italic mb-4 bg-white/30 p-2 rounded w-full">"{notes}"</h1>
      
      <Stack direction="row" spacing={1} sx={{ mt: "auto", width: "100%" }}>
        {status === "confirmed" && link && (
          <Button
            variant="contained"
            color="primary"
            size="small"
            startIcon={<VideoCallIcon />}
            href={link}
            target="_blank"
            fullWidth
          >
            Join Meeting
          </Button>
        )}
        <Button
          variant="outlined"
          color="error"
          size="small"
          startIcon={<DeleteIcon />}
          onClick={handleDelete}
          disabled={mutation.isPending}
          sx={{ flexShrink: 0 }}
        >
          {mutation.isPending ? "..." : "Cancel"}
        </Button>
      </Stack>
    </div>
  );
}

export default BookedMeeting;
