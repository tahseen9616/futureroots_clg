import { getCoursesQuery } from "../../api/course";
import { GetUserQuery } from "../../api/user";
import Error from "../Error";
import Loading from "../Loading";
import Searchbox from "../SearchBox";
import React, { useState } from "react";

function Courses() {
  const { data: user } = GetUserQuery();
  const { data, isLoading, isError } = getCoursesQuery(user?.classname);
  const [searchQuery, setSearchQuery] = useState("");

  if (isError) return <Error />;

  if (data && data.length === 0 && !isLoading) {
    return (
      <div className="base-container py-[10vh] text-center">
        <h2 className="text-2xl font-merri text-gray-500">
          No courses found for {user?.classname || "your class"} yet.
        </h2>
        <p className="mt-2 text-gray-400">Check back later for updates from your mentor!</p>
      </div>
    );
  }

  return (
    <div>
      {isLoading ? (
        <Loading />
      ) : (
        <div className="base-container py-[5vh]">
          <h2 className="text-3xl font-merri mb-5">
            Courses for {user?.classname || "your class"}
          </h2>
          <Searchbox text="Search for the course.." searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
            <hr className="my-5"/>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {data?.map((course) => (
                <div
                  key={course.id}
                  className="bg-green-200 w-[270px] h-[250px] rounded-lg bg-contain group cursor-pointer shadow-lg"  style={{ backgroundImage: `url(${course.img})` }} 
                >
                  {/* <img
                    src={course.img}
                    alt={course.name}
                    className="w-full h-auto mb-2"
                  /> */}
                  
                  <div className="group-hover:opacity-80 opacity-0 bg-theme text-center flex-col-center w-full h-full rounded-lg p-5 font-comf">
                    <h1 className="text-primary text-3xl font-merri">{course.name}</h1>
                    <p className="text-white mb-4">{course.description}</p>
                    {course.fileUrl && (
                      <a 
                        href={course.fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="bg-white text-green-700 px-4 py-2 rounded-full font-bold hover:bg-green-50 transition-colors inline-flex items-center gap-2"
                      >
                        <span>Download</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
      </div>
        )
      }
      
    </div>
  );
}

export default Courses;
