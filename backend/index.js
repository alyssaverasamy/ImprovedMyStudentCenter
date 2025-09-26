import express from 'express';
const app = express();
import cors from "cors";
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv';

import { studentRouter } from "./routes/student.routes.js";
import { programRouter } from "./routes/program.routes.js";
import { courseRouter } from './routes/course.routes.js';
import { analyticsRouter } from './routes/analytics.routes.js';

dotenv.config();


app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json());
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);


app.use('/student', studentRouter);
app.use('/program', programRouter);
app.use('/course', courseRouter);
app.use('/analytics', analyticsRouter);


app.listen(5050, () => console.log(`[${new Date().toISOString()}] App is running on port 5050`));


// // Route to fetch data from Supabase
// app.get("/getData", async (req, res) => {
//     try {
//         // Fetch data from both tables using a related query
//         const { data, error } = await supabase
//             .from("student")
//             .select(`
//                 *,
//                 personal_data (
//                     std_id,
//                     birth_date,
//                     gender,
//                     email
//                 )
//             `);

//         if (error) {
//             console.error("Error fetching data:", error.message);
//             return res.status(500).send("Error fetching data from Supabase.");
//         }

//         console.log("Fetched data:", data); // Log the combined data to the console
//         res.status(200).json(data); // Send the combined data as JSON response
//     } catch (err) {
//         console.error("Unexpected error:", err);
//         res.status(500).send("Unexpected server error.");
//     }
// });



// // app.listen(5050, () => console.log(`[${new Date().toISOString()}] App is running on port 5050`));
// app.listen(5001, () => console.log(`[${new Date().toISOString()}] App is running on port 5001`));