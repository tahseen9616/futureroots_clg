import React, { useEffect, useState } from "react";
import Leftbar from "../Leftbar"
import { getMentorsQuery, myRequestedMeetingsQuery } from "../../api/meetings";
import MentorCard from "../mentor/MentorCard";
import BookedMeeting from "./BookedMeeting";
import Loading from "../Loading";
import Error from "../Error";

function Meeting() {
  const data = getMentorsQuery();
  const myrequestedmeetings = myRequestedMeetingsQuery();
  const { isLoading: Meetingloading, isError: Meetingerror } = myrequestedmeetings;
  const { isLoading: Mentorloading, isError: Mentorerror } = data;
  const [meetings, setMeetings] = useState([]);
  const [bookedmeetings, setbookmeetings] = useState([]);

  useEffect(() => {
    if (data?.data) {
      setMeetings(data.data);
    }
    if (myrequestedmeetings?.data) {
      setbookmeetings(myrequestedmeetings.data);
    }
  }, [data?.data, myrequestedmeetings?.data]);
  if(Meetingerror){
    return <div><Error/></div>
  }
  if(Mentorerror){
    return <div><Error/></div>
  }
  return (
    <div className="base-container py-[5vh] ">
      {/* <div className="w-1/4 h-screen ">
        <Leftbar />
      </div> */}



          <h1 className="text-3xl font-merri">
            Doubt Sessions{"("}Book a 1:1 call{")"}
          </h1>
          

        <div className="primary-container ">
            <div className="text-center font-serif text-4xl">Available <span className="font-comf text-theme">Mentors</span></div>
            <hr className="my-5" />
            <div className="flex-row-center">
              {meetings?.length > 0 ? (
                meetings?.map((meet) => (
                  <MentorCard
                    id={meet.id}
                    phonenumber={meet.phonenumber}
                    email={meet.email}
                    name={meet.name}

                  />
                ))
              ) : (
                <h1>no mentors found</h1>
              )}
            </div>
            <div className="text-center font-serif text-4xl mt-10 mb-5">Booked <span className="font-comf text-theme">Calls</span></div>
        <hr className="my-5" />
        <div className="flex-row-center">
            {bookedmeetings?.length > 0 ? (
                bookedmeetings?.map((meeting) => (
                  <BookedMeeting
                    id={meeting.id}
                    dates={meeting.dates}
                    status={meeting.status}
                    name={meeting.guest.name}
                    email={meeting.guest.email}
                    phonenumber={meeting.guest.phonenumber}
                    notes={meeting.notes}
                    link={meeting.link}
                  />
                ))
              ) : (
                <h1>No booked meetings found</h1>
            )}
        </div>
        </div>
       
        
       
         
        
      </div>
  );
}

export default Meeting;
