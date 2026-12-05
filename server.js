const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.static(path.join(__dirname, "public")));

const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 }
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Chetan App Converter Backend Running"
    });
});

app.post("/api/upload", upload.single("websiteZip"), (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please upload ZIP file"
        });
    }

    res.json({
        success: true,
        message: "ZIP uploaded successfully",
        filename: req.file.filename
    });
});

app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Chetan App Converter running on port " + PORT);
});
