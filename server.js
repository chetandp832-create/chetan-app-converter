const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));

const publicDir = path.join(__dirname, "public");
const uploadDir = path.join(__dirname, "uploads");
const indexFile = path.join(__dirname, "index.html");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, crypto.randomUUID() + extension);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 100 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (path.extname(file.originalname).toLowerCase() !== ".zip") {
            return cb(new Error("Only ZIP files are allowed"));
        }
        cb(null, true);
    }
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Chetan App Converter Backend Running",
        version: "2.0.0"
    });
});

app.post("/api/upload", upload.single("websiteZip"), (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please upload a ZIP file"
        });
    }

    res.json({
        success: true,
        message: "ZIP uploaded successfully",
        filename: req.file.filename
    });
});

app.use((err, req, res, next) => {
    res.status(err instanceof multer.MulterError ? 400 : 400).json({
        success: false,
        message: err.message || "Something went wrong"
    });
});

app.get("/", (req, res) => {
    res.sendFile(indexFile);
});

app.use((req, res) => {
    if (req.path.startsWith("/api/")) {
        return res.status(404).json({
            success: false,
            message: "API route not found"
        });
    }

    res.sendFile(indexFile);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Chetan App Converter running on port " + PORT);
});
