import React, { useEffect, useState } from "react";
import { mentorTestQuery, getSubmissionsQuery } from "../../api/test";
import Loading from "../Loading";
import Error from "../Error";
import Searchbox from "../SearchBox";
import { 
  Button, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper
} from "@mui/material";
import { Assessment as ResultsIcon, Assignment as TestIcon } from "@mui/icons-material";

const SubmissionsDialog = ({ open, onClose, testId, testTitle }) => {
  const { data: submissions, isLoading } = getSubmissionsQuery(testId);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, bgcolor: "#f1f8e9" }}>
        <ResultsIcon color="success" />
        Results for: {testTitle}
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        {isLoading ? (
          <Loading />
        ) : submissions?.length > 0 ? (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: "bold" }}>Student Name</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Class</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Score</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Feedback</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Submitted On</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {submissions.map((sub) => (
                <TableRow key={sub.id}>
                  <TableCell>{sub.student.name}</TableCell>
                  <TableCell>{sub.student.classname}</TableCell>
                  <TableCell sx={{ color: "success.main", fontWeight: "bold" }}>{sub.score}</TableCell>
                  <TableCell sx={{ fontStyle: "italic", fontSize: "0.8rem" }}>{sub.feedback || "No feedback"}</TableCell>
                  <TableCell>{new Date(sub.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Box sx={{ textAlign: "center", py: 5 }}>
            <Typography variant="body1" color="text.secondary">No submissions yet.</Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="success">Close</Button>
      </DialogActions>
    </Dialog>
  );
};

function Mentortest() {
  const { data, isLoading, isError } = mentorTestQuery();
  const [test, setTest] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTest, setSelectedTest] = useState(null);
  const [openResults, setOpenResults] = useState(false);

  useEffect(() => {
    if (data) {
      setTest(data);
    }
  }, [data]);

  const handleOpenResults = (testItem) => {
    setSelectedTest(testItem);
    setOpenResults(true);
  };

  const filteredTests = test?.filter((item) =>
    item.subject.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };

  if (isError) return <Error />;

  return (
    <div>
      {isLoading ? (
        <Loading />
      ) : (
        <div className="base-container py-[5vh]">
          <h1 className="text-3xl font-merri mb-6">Your Created Tests</h1>
          <Searchbox text="Search for the test..." searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
          <hr className="my-5" />
          <div className="overflow-auto rounded-xl bg-white shadow-lg p-5">
            <table className="font-comf w-full text-left">
              <thead className="bg-green-50">
                <tr className="font-mono">
                  <th className="p-4">Subject</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Class</th>
                  <th className="p-4 text-center">Results</th>
                </tr>
              </thead>
              <tbody>
                {filteredTests?.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4 font-bold text-green-700">{item?.subject?.name}</td>
                    <td className="p-4">{item?.title}</td>
                    <td className="p-4 text-sm text-gray-500">
                      {new Date(item?.createdAt).toLocaleDateString("en-US", options)}
                    </td>
                    <td className="p-4">
                      <Typography variant="caption" sx={{ bgcolor: "#e8f5e9", px: 1, py: 0.5, borderRadius: 1 }}>
                        {item.class.name}
                      </Typography>
                    </td>
                    <td className="p-4 text-center">
                      <Button
                        startIcon={<ResultsIcon />}
                        size="small"
                        color="success"
                        variant="outlined"
                        onClick={() => handleOpenResults(item)}
                      >
                        View Submissions
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTest && (
        <SubmissionsDialog 
          open={openResults} 
          onClose={() => setOpenResults(false)} 
          testId={selectedTest.id}
          testTitle={selectedTest.title}
        />
      )}
    </div>
  );
}

export default Mentortest;
