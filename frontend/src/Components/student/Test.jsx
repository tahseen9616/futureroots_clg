import React, { useEffect, useState } from "react";
import { getTestsQuery, submitTest } from "../../api/test";
import Error from "../Error";
import Loading from "../Loading";
import Searchbox from "../SearchBox";
import { AiFillEye } from "react-icons/ai";
import { 
  Button, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField,
  Typography,
  Box,
  Link
} from "@mui/material";
import { Launch as LaunchIcon, AssignmentTurnedIn as DoneIcon } from "@mui/icons-material";
import toast from "react-hot-toast";

const Test = () => {
  const { data, isLoading, isError, refetch } = getTestsQuery();
  const [test, setTest] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTestId, setSelectedTestId] = useState(null);
  const [submissionData, setSubmissionData] = useState({
    score: "",
    feedback: ""
  });

  useEffect(() => {
    setTest(data);
  }, [data]);

  const handleOpenDialog = (testId) => {
    setSelectedTestId(testId);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSubmissionData({ score: "", feedback: "" });
  };

  const handleSubmitScore = async () => {
    if (!submissionData.score) {
      return toast.error("Please enter your score");
    }
    try {
      const res = await submitTest({
        testId: selectedTestId,
        score: submissionData.score,
        feedback: submissionData.feedback
      });
      if (res.success) {
        toast.success("Result submitted successfully!");
        handleCloseDialog();
      }
    } catch (error) {
      toast.error("Failed to submit result");
    }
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
          <h1 className="font-merri text-3xl">Tests Available for You</h1>

          <Searchbox
            test="Search your test.."
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
          <hr className="my-5" />
          <div className="overflow-auto rounded-lg bg-green-50 shadow-sm text-center text-sm p-5 ">
            <table className="font-comf w-full text-left">
              <thead className="bg-green-100">
                <tr>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Test Title</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Mentor</th>
                  <th className="p-3 text-center">Options</th>
                </tr>
              </thead>
              <tbody>
                {filteredTests?.map((item) => (
                  <tr key={item.id} className="border-b border-green-100 hover:bg-green-100/50 transition-colors">
                    <td className="p-3 font-bold text-green-700">{item.subject.name}</td>
                    <td className="p-3">{item.title}</td>
                    <td className="p-3 text-xs text-gray-600">{item.description}</td>
                    <td className="p-3 text-xs">
                      {new Date(item?.createdAt).toLocaleDateString("en-US", options)}
                    </td>
                    <td className="p-3">{item.owner.name}</td>
                    <td className="p-3">
                      <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
                        <Button
                          variant="contained"
                          size="small"
                          color="primary"
                          startIcon={<LaunchIcon />}
                          href={item.assetUrl?.[0]}
                          target="_blank"
                          disabled={!item.assetUrl?.[0]}
                        >
                          Take Test
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          color="success"
                          startIcon={<DoneIcon />}
                          onClick={() => handleOpenDialog(item.id)}
                        >
                          Submit Score
                        </Button>
                      </Box>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredTests?.length === 0 && (
              <Box sx={{ py: 10, color: "text.secondary" }}>
                No tests found matching your search.
              </Box>
            )}
          </div>
        </div>
      )}

      {/* Submission Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle sx={{ fontWeight: "bold", color: "#2e7d32" }}>Submit Test Result</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 3, color: "text.secondary" }}>
            After completing the test on the external platform, please enter your score here to keep track of your progress.
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Your Score"
            type="number"
            fullWidth
            variant="outlined"
            value={submissionData.score}
            onChange={(e) => setSubmissionData({ ...submissionData, score: e.target.value })}
            placeholder="e.g. 85"
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Feedback/Notes (Optional)"
            multiline
            rows={3}
            fullWidth
            variant="outlined"
            value={submissionData.feedback}
            onChange={(e) => setSubmissionData({ ...submissionData, feedback: e.target.value })}
            placeholder="How was the test?"
          />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
          <Button onClick={handleSubmitScore} variant="contained" color="success">Submit Result</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Test;

{
  /* <div className="overflow-auto rounded-lg bg-gray-200">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-2 px-4 py-2 font-semibold bg-gray-300">
                <div>Subject</div>
                <div>Description</div>
                <div>Title</div>
                <div>Subject</div>
                <div>Created by</div>
              </div>
             
              {filteredTests?.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 lg:grid-cols-5 gap-2 px-4 py-2 border-t border-gray-300"
                >
                  <div>{item.description}</div>
                  <div>{item.title || "dummy t1"}</div>
                  <div>{item.subject.name}</div>
                  <div>{item.owner.name}</div>
                  <div>
                    {new Date(item.createdAt).toLocaleDateString(
                      "en-US",
                      options
                    )}
                  </div>
                </div>
              ))}
            </div>
              )
 */
}
