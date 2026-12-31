const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.RAILRADAR_API_KEY;
const BASE_URL = "https://api.railradar.in/v1";
app.use(express.static(path.join(__dirname, 'public')));
app.get("/api/health", (req, res) => {
    res.json({
       success: true,
       message: "Railflow API is running"
    });
});
app.get("/api/train/:number", async (req, res) => {
    const { number } = req.params;
    if(!/^\d{5}$/.test(number)){
        return res.status(400).json({
            success: false,
            message: "invalid train number"
        })
    }
    if(!API_KEY) {
        return res.status(500).json({
            success: false,
            message: "API key is not configured"
        })
    }
try {
    const url = `${BASE_URL}/trains/${number}/route?format=geojson&stops=true`;
    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${API_KEY}`
        },
        signal: AbortSignal.timeout(15000)
    })
    const data = await response.json();
    if(!response.ok || !data.success){
        return res.status(response.ok ? 502 : response.status).json({
            success: false,
            message: data.error?.message || "unable to fetch train route"
        })
    }
    res.json(data);
} catch (error) {
    res.status(500).json({
        success: false,
        message: "not connected to hell api of railradar"
    });
}
})
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})