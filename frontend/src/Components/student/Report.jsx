import React from 'react';
import { GetStudentStatsQuery } from '../../api/user';
import Loading from '../Loading';
import Error from '../Error';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Grid, 
  LinearProgress, 
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import { 
  TrendingUp, 
  Assignment, 
  EmojiEvents, 
  Timeline 
} from '@mui/icons-material';

const Report = () => {
  const { data: stats, isLoading, isError } = GetStudentStatsQuery();

  if (isLoading) return <Loading />;
  if (isError) return <Error />;

  const submissions = stats?.submissions || [];
  const avgScore = stats?.avgScore || 0;
  const totalTests = stats?.totalTests || 0;

  // Determine performance color
  const getScoreColor = (score) => {
    if (score >= 80) return '#2e7d32'; // Green
    if (score >= 60) return '#ed6c02'; // Orange
    return '#d32f2f'; // Red
  };

  return (
    <Box sx={{ p: 4, bgcolor: '#fcfdfd', minHeight: '100vh' }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a4d2e', mb: 1, fontFamily: 'Merriweather' }}>
          Academic Performance Report
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', fontFamily: 'Comfortaa' }}>
          Welcome back, {stats?.name}. Here's a detailed overview of your progress in {stats?.classname}.
        </Typography>
      </Box>

      {/* Stats Overview */}
      <Grid container spacing={3} sx={{ mb: 6 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #e8f5e9' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ bgcolor: '#e8f5e9', p: 2, borderRadius: 3, color: '#2e7d32' }}>
                <Timeline fontSize="large" />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Average Score</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: getScoreColor(avgScore) }}>
                  {avgScore}%
                </Typography>
              </Box>
            </CardContent>
            <Box sx={{ px: 2, pb: 2 }}>
              <LinearProgress 
                variant="determinate" 
                value={avgScore} 
                sx={{ height: 8, borderRadius: 4, bgcolor: '#f1f1f1', '& .MuiLinearProgress-bar': { bgcolor: getScoreColor(avgScore) } }} 
              />
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #e3f2fd' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ bgcolor: '#e3f2fd', p: 2, borderRadius: 3, color: '#1976d2' }}>
                <Assignment fontSize="large" />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Tests Completed</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a4d2e' }}>
                  {totalTests}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #fff3e0' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ bgcolor: '#fff3e0', p: 2, borderRadius: 3, color: '#ed6c02' }}>
                <EmojiEvents fontSize="large" />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Current Standing</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a4d2e' }}>
                  {avgScore >= 80 ? 'Excellent' : avgScore >= 60 ? 'Good' : 'Keep it up'}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Submission History */}
      <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1a4d2e', mb: 3, fontFamily: 'Merriweather' }}>
        Submission History
      </Typography>
      
      <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#1a4d2e' }}>
            <TableRow>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Subject</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Test Title</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Date</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Score</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {submissions.length > 0 ? submissions.map((sub) => (
              <TableRow key={sub.id} hover>
                <TableCell sx={{ fontWeight: 'bold', color: '#27ac1f' }}>
                  {sub.test?.subject?.name || 'N/A'}
                </TableCell>
                <TableCell>{sub.test?.title || 'N/A'}</TableCell>
                <TableCell>{new Date(sub.createdAt).toLocaleDateString()}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>{sub.score}%</TableCell>
                <TableCell>
                  <Chip 
                    label={sub.score >= 40 ? 'Passed' : 'Need Improvement'} 
                    size="small"
                    sx={{ 
                      bgcolor: sub.score >= 40 ? '#e8f5e9' : '#ffebee',
                      color: sub.score >= 40 ? '#2e7d32' : '#d32f2f',
                      fontWeight: 'bold'
                    }}
                  />
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                  No submissions found. Take a test to see your report!
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Report;