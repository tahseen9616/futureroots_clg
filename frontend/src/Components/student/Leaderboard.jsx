import React from "react";
import { GetLeaderboardQuery } from "../../api/user";
import Loading from "../Loading";
import Error from "../Error";
import { 
  Box, 
  Typography, 
  Paper, 
  Avatar, 
  Stack, 
  Divider,
  Chip,
  LinearProgress
} from "@mui/material";
import { 
  EmojiEvents as TrophyIcon, 
  Stars as StarsIcon,
  MilitaryTech as MedalIcon,
  TrendingUp as TrendingUpIcon
} from "@mui/icons-material";

const Leaderboard = () => {
  const { data: students, isLoading, isError } = GetLeaderboardQuery();

  if (isLoading) return <Loading />;
  if (isError) return <Error />;

  const getRankStyles = (index) => {
    switch(index) {
      case 0: return { color: "#FFD700", icon: <TrophyIcon sx={{ fontSize: 40 }} />, bg: "rgba(255, 215, 0, 0.1)" };
      case 1: return { color: "#C0C0C0", icon: <MedalIcon sx={{ fontSize: 35 }} />, bg: "rgba(192, 192, 192, 0.1)" };
      case 2: return { color: "#CD7F32", icon: <MedalIcon sx={{ fontSize: 30 }} />, bg: "rgba(205, 127, 50, 0.1)" };
      default: return { color: "#757575", icon: <StarsIcon />, bg: "transparent" };
    }
  };

  return (
    <Box sx={{ p: 4, maxWidth: 900, mx: "auto" }}>
      <Box sx={{ mb: 6, textAlign: "center" }}>
        <Typography variant="h3" fontWeight="bold" gutterBottom sx={{ color: "#2e7d32", display: "flex", alignItems: "center", justifyContent: "center", gap: 2 }}>
          <TrophyIcon fontSize="large" />
          Hall of Fame
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Celebrating our top achievers based on average test scores.
        </Typography>
      </Box>

      <Stack spacing={1.5}>
        {students?.filter(s => s.testCount > 0).slice(0, 10).map((student, index) => {
          const styles = getRankStyles(index);
          return (
            <Paper 
              key={student.id}
              elevation={0}
              sx={{ 
                p: 1.5, 
                px: 2,
                borderRadius: 2, 
                border: index < 3 ? `1px solid ${styles.color}` : "1px solid #eee",
                bgcolor: styles.bg,
                transition: "transform 0.1s",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box sx={{ width: 40, display: "flex", justifyContent: "center", fontWeight: "bold", fontSize: "1.1rem", color: styles.color }}>
                  {index < 3 ? styles.icon : `#${index + 1}`}
                </Box>
                
                <Avatar 
                  sx={{ 
                    width: 35, 
                    height: 35, 
                    bgcolor: styles.color,
                    fontSize: "1rem",
                    fontWeight: "bold"
                  }}
                >
                  {student.name.charAt(0)}
                </Avatar>

                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body1" fontWeight="bold" sx={{ fontSize: "0.95rem" }}>
                    {student.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {student.classname} • {student.testCount} Tests
                  </Typography>
                </Box>

                <Box sx={{ textAlign: "right", minWidth: 120 }}>
                  <Typography variant="h6" fontWeight="bold" color="primary" sx={{ fontSize: "1.1rem" }}>
                    {student.avgScore}%
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={student.avgScore} 
                    sx={{ mt: 0.5, height: 4, borderRadius: 2, bgcolor: "rgba(0,0,0,0.05)" }}
                    color={student.avgScore > 75 ? "success" : student.avgScore > 50 ? "warning" : "error"}
                  />
                </Box>
              </Box>
            </Paper>
          );
        })}

        {(!students || students.filter(s => s.testCount > 0).length === 0) && (
          <Box sx={{ textAlign: "center", py: 5 }}>
            <Typography variant="body2" color="text.secondary">Only students with at least one test submission are shown.</Typography>
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export default Leaderboard;