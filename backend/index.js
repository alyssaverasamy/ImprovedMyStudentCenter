import express from "express";
import cors from "cors";

const app = express();
app.use(cors());

app.get("/getData", (req,res)=>{
    res.send("first backend message sent to frontend!!!");
});

app.listen(5050, ()=>console.log("app is running"));