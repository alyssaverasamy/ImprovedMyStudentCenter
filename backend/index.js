import express from "express";
import cors from "cors";
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const app = express();
app.use(cors());

// app.get("/getData", (req,res)=>{
//     res.send("first backend message sent to frontend!!!");
// });

// Route to fetch data from Supabase
app.get("/getData", async (req, res) => {
    try {
        // Fetch data from both tables using a related query
        const { data, error } = await supabase
            .from("student")
            .select(`
                *,
                personal_data (
                    std_id,
                    birth_date,
                    gender,
                    email
                )
            `);

        if (error) {
            console.error("Error fetching data:", error.message);
            return res.status(500).send("Error fetching data from Supabase.");
        }

        console.log("Fetched data:", data); // Log the combined data to the console
        res.status(200).json(data); // Send the combined data as JSON response
    } catch (err) {
        console.error("Unexpected error:", err);
        res.status(500).send("Unexpected server error.");
    }
});

app.get("/getClassHistory", async (req, res) => {
    try {
      // Fetch data from course_history with related tables
      const { data, error } = await supabase
        .from("course_history")
        .select(`
          *,
          student (
            first_name,
            last_name
          ),
          course (
            name,
            desc,
            credit_hours,
            weekly_hours
          ),
          term (
            desc,
            start_date,
            end_date
          )
        `);
  
      if (error) {
        console.error("Error fetching class history data:", error.message);
        return res.status(500).send("Error fetching class history data from Supabase.");
      }
  
      console.log("Fetched Class History Data:", data);
      res.status(200).json(data); // Send data as JSON response
    } catch (err) {
      console.error("Unexpected error:", err);
      res.status(500).send("Unexpected server error.");
    }
  });
  

app.listen(5050, ()=>console.log("app is running"));