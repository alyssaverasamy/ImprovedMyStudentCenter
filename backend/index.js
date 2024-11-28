// import express from "express";
// import cors from "cors";
// import { createClient } from '@supabase/supabase-js'
// import dotenv from 'dotenv';

// dotenv.config();

// const supabaseUrl = process.env.SUPABASE_URL;
// const supabaseKey = process.env.SUPABASE_KEY;
// const supabase = createClient(supabaseUrl, supabaseKey);

// const app = express();
// // app.use(cors());

// // Middleware for CORS
// app.use(cors({
//   origin: '*',
//   methods: ['GET', 'POST'],
//   allowedHeaders: ['Content-Type']
// }));

// //Middleware to parse JSON
// app.use(express.json());

// // Middleware to log incoming requests
// app.use((req, res, next) => {
//   console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
//   next();
// });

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

// app.get("/getClassHistory", async (req, res) => {
//   const { student_id } = req.query;

//   if (!student_id) {
//     return res.status(400).send("Student ID is required.");
//   }

//   try {
//     // Fetch data filtered by student_id
//     const { data, error } = await supabase
//       .from("course_history")
//       .select(`
//         *,
//         student (
//           first_name,
//           last_name
//         ),
//         course (
//           name,
//           desc,
//           credit_hours,
//           weekly_hours
//         ),
//         term (
//           desc,
//           start_date,
//           end_date
//         )
//       `)
//       .eq("student_id", parseInt(student_id, 10)); // ensures integer for the id

//     if (error) {
//       console.error("Error fetching class history data:", error.message);
//       return res.status(500).send("Error fetching class history data.");
//     }

//     console.log("Fetched Class History Data:", data);
//     res.status(200).json(data);
//   } catch (err) {
//     console.error("Unexpected error:", err);
//     res.status(500).send("Unexpected server error.");
//   }
// });

// app.get("/getCurrentEnrollments", async (req, res) => {
//   const { student_id } = req.query;

//   if (!student_id) {
//     return res.status(400).send("Student ID is required.");
//   }

//   try {
//     // Fetch data filtered by student_id
//     const { data, error } = await supabase
//       .from("student_enrollments")
//       .select(`
//         *,
//         class (
//           *,
//           course (
            
//           )
//         ),
//         term (
//           *
//         )
//       `)
//       .eq("student_id", parseInt(student_id, 10)); // ensures integer for the id

//     if (error) {
//       console.error("Error fetching current enrollment data:", error.message);
//       return res.status(500).send("Error fetching current enrollment data.");
//     }

//     console.log("Fetched current enrollment Data:", data);
//     res.status(200).json(data);
//   } catch (err) {
//     console.error("Unexpected error:", err);
//     res.status(500).send("Unexpected server error.");
//   }
// });

// app.get("/getEnrollmentCart", async (req, res) => {
//   const { student_id } = req.query;

//   if (!student_id) {
//     return res.status(400).send("Student ID is required.");
//   }

//   try {
//     // Fetch data filtered by student_id
//     const { data, error } = await supabase
//       .from("enrollment_cart")
//       .select(`
//         *
//       `)
//       .eq("student_id", parseInt(student_id, 10)); // ensures integer for the id

//     if (error) {
//       console.error("Error fetching enrollment cart data:", error.message);
//       return res.status(500).send("Error fetching enrollment cart data.");
//     }

//     console.log("Fetched enrollment cart Data:", data);
//     res.status(200).json(data);
//   } catch (err) {
//     console.error("Unexpected error:", err);
//     res.status(500).send("Unexpected server error.");
//   }
// });



// app.get("/getProgramRequirements", async (req, res) => {
//   const { program_id } = req.query;

//   if (!program_id) {
//     return res.status(400).send("progran ID is required.");
//   }

//   try {
//     // Fetch data filtered by student_id
//     const { data, error } = await supabase
//       .from("program_requirement")
//       .select(`
//         course (
//         id,
//         name
//         ),
//         requirement_type

//       `)
//       .eq("program_id", program_id) // ensures integer for the id
//       .order('requirement_type');

//     if (error) {
//       console.error("Error fetching enrollment cart data:", error.message);
//       return res.status(500).send("Error fetching enrollment cart data.");
//     }

//     console.log("Fetched enrollment cart Data:", data);
//     res.status(200).json(data);
//   } catch (err) {
//     console.error("Unexpected error:", err);
//     res.status(500).send("Unexpected server error.");
//   }
// });





// app.get("/getStudentProgram", async (req, res) => {
//   const { student_id, term } = req.query;

//   if (!student_id) {
//     return res.status(400).send("Student ID is required.");
//   }

//   try {
//     // Fetch data filtered by student_id
//     const { data, error } = await supabase
//       .from("student")
//       .select(`
//         program_id
//       `)
//       .eq("id", parseInt(student_id, 10)) // ensures integer for the id
//       .single();

//     if (error_program) {
//       console.error("Error fetching student program data:", error.message);
//       return res.status(500).send("Error fetching student program data.");
//     }

//     console.log("Fetched student program:", data.program_id);
//     res.status(200).json(data.program_id);
//   } catch (err) {
//     console.error("Unexpected error:", err);
//     res.status(500).send("Unexpected server error.");
//   }
// });

// app.post("/addSectionToCart", async (req, res) => {
//   console.log(`[${new Date().toISOString()}] POST /addSectionToCart`);
//   console.log("Request Body:", req.body);

//   const { student_id, section_id, class_id } = req.body;

//   if (!student_id || !section_id || !class_id ) {
//     console.log("Missing student_id or section_id or class_id");
//     return res.status(400).json({ success: false, message: "Student ID, section id, and class id are required." });
//   }

//   try {
//     const { data, error } = await supabase
//       .from("enrollment_cart")
//       .insert(
//         {
//           student_id: student_id,
//           section_id: section_id,
//           class_id: class_id
//         }
//       )
//       .select();

//     if (error) {
//       console.error("supabase error:", error.message);
//       return res.status(500).json({ success: false, message: "error verifying student, section, or class" });
//     }

//     if (!data) {
//       console.log("invalid student enrollment cart or section data");
//       return res.status(401).json({ success: false, message: "invalid student enrollment cart or section data" });
//     }

//     console.log("section successfully added to student's enrollment cart", data);
//     res.status(200).json({ success: true, message: "section successfully added to student's enrollment cart" });
//   } catch (err) {
//     console.error("unexpected error during enrollment cart add:", err);
//     res.status(500).json({ success: false, message: "unexpected error during enrollment cart add:" });
//   }
// });

// app.post("/addClassToHistory", async (req, res) => {
//   console.log(`[${new Date().toISOString()}] POST /addClassToHistory`);
//   console.log("Request Body:", req.body);

//   const { student_id, class_id, grade, status } = req.body;

//   if (!student_id || !class_id || !grade || !status ) {
//     console.log("missing student_id or class_id or grade or status");
//     return res.status(400).json({ success: false, message: "student_id, class_id, grade, and status are required" });
//   }

//   try {
//     const { data, error } = await supabase
//       .from("class_history")
//       .insert(
//         {
//           student_id: student_id,
//           class_id: class_id,
//           grade: grade,
//           status: status
//         }
//       )
//       .select();

//     if (error) {
//       console.error("supabase error:", error.message);
//       return res.status(500).json({ success: false, message: "error verifying student, class, grade, or status" });
//     }

//     if (!data) {
//       console.log("invalid student, class, grade, or status");
//       return res.status(401).json({ success: false, message: "invalid student, class, grade, or status" });
//     }

//     console.log("section successfully added to student's class history", data);
//     res.status(200).json({ success: true, message: "section successfully added to student's class history" });
//   } catch (err) {
//     console.error("unexpected error during class history add:", err);
//     res.status(500).json({ success: false, message: "unexpected error during class history add:" });
//   }
// });

// app.post("/addStudentEnrollment", async (req, res) => {
//   console.log(`[${new Date().toISOString()}] POST /addStudentEnrollment`);
//   console.log("Request Body:", req.body);

//   const { student_id, class_id, section_id } = req.body;

//   if (!student_id || !section_id || !class_id ) {
//     console.log("Missing student_id or section_id or class_id");
//     return res.status(400).json({ success: false, message: "Student ID, section id, and class id are required." });
//   }

//   try {
//     const { data, error } = await supabase
//       .from("student_enrollment")
//       .insert(
//         {
//           student_id: student_id,
//           class_id: class_id,
//           section_id: section_id
//         }
//       )
//       .select();

//     if (error) {
//       console.error("supabase error:", error.message);
//       return res.status(500).json({ success: false, message: "error verifying student, section, or class" });
//     }

//     if (!data) {
//       console.log("invalid student enrollment data");
//       return res.status(401).json({ success: false, message: "invalid student enrollment data" });
//     }

//     console.log("student successfully enrolled", data);
//     res.status(200).json({ success: true, message: "student successfully enrolled" });
//   } catch (err) {
//     console.error("unexpected error during enrollment", err);
//     res.status(500).json({ success: false, message: "unexpected error during enrollment:" });
//   }
// });

// app.post("/students/login", async (req, res) => {
//   console.log(`[${new Date().toISOString()}] POST /students/login`);
//   console.log("Request Body:", req.body);

//   const { student_id, password } = req.body;

//   if (!student_id || !password) {
//     console.log("Missing student_id or password");
//     return res.status(400).json({ success: false, message: "Student ID and password are required." });
//   }

//   try {
//     const { data, error } = await supabase
//       .from("student")
//       .select("id, password")
//       .eq("id", student_id)
//       .eq("password", password)
//       .single();

//     if (error) {
//       console.error("Supabase error:", error.message);
//       return res.status(500).json({ success: false, message: "Error verifying login." });
//     }

//     if (!data) {
//       console.log("Invalid Student ID or Password");
//       return res.status(401).json({ success: false, message: "Invalid Student ID or Password" });
//     }

//     console.log("Login successful:", data);
//     res.status(200).json({ success: true, message: "Login successful." });
//   } catch (err) {
//     console.error("Unexpected error during login:", err);
//     res.status(500).json({ success: false, message: "Unexpected server error during login." });
//   }
// });



// //login screen functionality
// app.post("/students/login", async (req, res) => {
//   console.log(`[${new Date().toISOString()}] POST /students/login`);
//   console.log("Request Body:", req.body);

//   const { student_id, password } = req.body;

//   if (!student_id || !password) {
//     console.log("Missing student_id or password");
//     return res.status(400).json({ success: false, message: "Student ID and password are required." });
//   }

//   try {
//     const { data, error } = await supabase
//       .from("student")
//       .select("id, password")
//       .eq("id", student_id)
//       .eq("password", password)
//       .single();

//     if (error) {
//       console.error("Supabase error:", error.message);
//       return res.status(500).json({ success: false, message: "Error verifying login." });
//     }

//     if (!data) {
//       console.log("Invalid Student ID or Password");
//       return res.status(401).json({ success: false, message: "Invalid Student ID or Password" });
//     }

//     console.log("Login successful:", data);
//     res.status(200).json({ success: true, message: "Login successful." });
//   } catch (err) {
//     console.error("Unexpected error during login:", err);
//     res.status(500).json({ success: false, message: "Unexpected server error during login." });
//   }
// });

// // app.listen(5050, () => console.log(`[${new Date().toISOString()}] App is running on port 5050`));
// app.listen(5001, () => console.log(`[${new Date().toISOString()}] App is running on port 5001`));

import express from 'express';
const app = express();
import cors from "cors";
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv';

//import studentRouter from "./routes/student.routes.js";
import { programRouter } from "./routes/program.routes.js";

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


//app.use('/student', studentRouter);
app.use('/program', programRouter);


app.listen(5001, () => console.log(`[${new Date().toISOString()}] App is running on port 5001`));