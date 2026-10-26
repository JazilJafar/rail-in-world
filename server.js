const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.static(path.join(__dirname, 'public')));
app.get("/api/health", (req, res) => {
    res.json({
       sucess: true,
       message: "Railflow API is running"
    });
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})