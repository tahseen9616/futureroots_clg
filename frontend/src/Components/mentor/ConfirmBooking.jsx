import React, { useEffect, useState } from "react";
import Leftbar from "../Leftbar"
import DateTime from "../DateTime";
import { useNavigate, useParams } from "react-router";
import { bookMeeting } from "../../api/meetings";
import { Button, Input } from "@mui/material";
import toast from "react-hot-toast";

function ConfirmBooking() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [selectedDates, setSelectedDates] = useState([]);
  const [notes, setNotes] = useState("");
  const bookmeeting = async () => {
    if (selectedDates.length === 0) {
      return toast.error("Please select at least one date by clicking 'Select this date'");
    }
    
    if (notes.trim().length < 10) {
      return toast.error("Please provide more details (at least 10 characters)");
    }

    const meetingInfo = {
      dates: selectedDates,
      guestId: id,
      notes: notes,
    };

    try {
      const res = await bookMeeting(meetingInfo);
      if (res && (res.success || res.status === 200)) {
        toast.success("Meeting request sent successfully!");
        navigate("/user/book-meeting");
      } else {
        toast.error(res?.message || "Failed to book meeting. Please try again.");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred while booking. Please check your connection.");
    }
  };
  const handleChildData = (dateTimeArray) => {
    setSelectedDates(dateTimeArray);
  };

  return (
    <div className="max-w-screen max-h-screen flex overflow-hidden">
      {/* <div className="w-1/4 h-screen">
       <Leftbar/>
      </div> */}
      <div className="bg-gray-200 w-full p-5  justify-center items-center">
        <h1 className="text-2xl font-bold my-5 ">Please give the dates </h1>
        <DateTime onData={handleChildData} />
        <div className="my-10">
          <h1 className="font-bold my-4 flex items-center">
            What guidance do you need? 
            <span className="text-red-500 ml-1">*</span>
            <span className="text-gray-500 text-xs font-normal ml-2">(Required, min 10 characters)</span>
          </h1>
          <textarea
            className={`w-1/2 h-32 px-4 py-2 rounded-lg border focus:outline-none focus:border-blue-500 ${
              notes.length > 0 && notes.length < 10 ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Please describe what you want to discuss with the mentor..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          ></textarea>
          <div className="text-xs mt-1 text-gray-500">
            {notes.length} characters (Need {Math.max(0, 10 - notes.length)} more)
          </div>
        </div>
        <Button
          onClick={() => {
            bookmeeting();
          }}
          variant="contained"
        >
          Confirm Meeting
        </Button>
      </div>
    </div>
  );
}

export default ConfirmBooking;
