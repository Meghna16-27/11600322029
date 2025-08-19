// frontend/src/App.js
import React, { useState } from 'react';
import { Container, TextField, Button, Typography, Alert, Box } from '@mui/material';
import axios from 'axios';

const App = () => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [expiryMinutes, setExpiryMinutes] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    setShortUrl('');

    try {
      const response = await axios.post('http://localhost:5000/api/shorten', {
        originalUrl,
        customCode: customCode || undefined,
        expiryMinutes: expiryMinutes || undefined
      });

      setShortUrl(response.data.shortUrl);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Typography variant="h4" gutterBottom>URL Shortener</Typography>
      <Box display="flex" flexDirection="column" gap={2}>
        <TextField
          label="Original URL"
          variant="outlined"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          fullWidth
        />
        <TextField
          label="Custom Shortcode (optional)"
          variant="outlined"
          value={customCode}
          onChange={(e) => setCustomCode(e.target.value)}
          fullWidth
        />
        <TextField
          label="Expiry in Minutes (optional, default 30)"
          variant="outlined"
          type="number"
          value={expiryMinutes}
          onChange={(e) => setExpiryMinutes(e.target.value)}
          fullWidth
        />
        <Button variant="contained" onClick={handleSubmit}>Shorten URL</Button>

        {shortUrl && (
          <Alert severity="success">
            Short URL: <a href={shortUrl} target="_blank" rel="noopener noreferrer">{shortUrl}</a>
          </Alert>
        )}

        {error && (
          <Alert severity="error">{error}</Alert>
        )}
      </Box>
    </Container>
  );
};

export default App;
