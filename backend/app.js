const express = require("express");
const app = express();
const cors = require("cors");
const path = require("path");
const mysql = require("mysql2/promise"); // Changed to promise version
const uid = require("uid-safe");
const crypto = require("crypto");
const SECRET = "your-very-secret-key";
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
const { Server } = require("socket.io");
const http = require("http").createServer(app); // Attach Express to HTTP server
const io = require("socket.io")(http, { cors: { origin: "*" } });

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:4200",
    methods: ["POST", "OPTIONS"],
    credentials: true,
  })
);

const users = new Map();

io.on("connection", (socket) => {
  console.log("New user connected:", socket.id);

  socket.on("register", (username) => {
    users.set(username, socket.id);
    console.log(`User registered: ${username} with socket ID ${socket.id}`);
  });

  socket.on("private-message", ({ to, from, message }) => {
    const sql = "INSERT INTO messages (`from`, `to`, message) VALUES (?, ?, ?)";
    db.query(sql, [from, to, message]);

    const targetSocketId = users.get(to);

    if (targetSocketId) {
      console.log("well its workiing")
      io.to(targetSocketId).emit("private-message", { from, to, message });
    }
    else{
      console.log("user is not online")
    }
  });

  socket.on("disconnect", () => {
    for (let [username, id] of users.entries()) {
      if (id === socket.id) {
        users.delete(username);
        break;
      }
    }
    console.log("User disconnected:", socket.id);
  });
});

const db = mysql.createPool({
  // Changed to createPool
  host: "localhost",
  user: "root",
  password: "Udaykora@2002",
  database: "Resumetask1",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

app.post('/messages', async (req, res) => {
  const { user1, user2 } = req.body;

  console.log(user1);
  console.log("maybe");
  console.log(user2);

  try {
    const [result] = await db.execute(
      "SELECT * FROM messages WHERE (`from` = ? AND `to` = ?) OR (`from` = ? AND `to` = ?) ORDER BY timestamp ASC",
      [user1, user2, user2, user1]
    );

    console.log(result);
    return res.json({messages:result});  
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});




const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "udaykora777@gmail.com", // Replace with your Gmail
    pass: "wgdg kefo pbdi loxq", // Use Gmail App Password, not normal one
  },
});

app.use(express.static(path.join(__dirname, "public")));

function createToken(email, process = "sign") {
  return crypto
    .createHmac("sha256", SECRET)
    .update(`${email}:${process}:${Date.now()}`)
    .digest("hex");
}

app.post("/createacc", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const token = await uid(7);

    const [result] = await db.execute(
      "INSERT INTO usercredentials (userid , Email, Password, urlid) VALUES (?, ?, ?,?)",
      [email, email, password, token]
    );

    await db.execute(
      "INSERT INTO userdata (aboutyourself, achievements, interests, email, fullname, mobileno, presentloc, usercredentials_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      ["", "", "", "", "", "", "", email]
    );

    return res.status(200).json({
      message: "Success.",
      urlid: token, // optional: return the token too
    });
  } catch (err) {
    console.error("❌ Error in /createacc:", err);
    return res.status(500).json({ message: "Server error." });
  }
});

app.post("/resetpass", async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    console.log(newPassword);
    if (!email || !newPassword) {
      return res.status(400).send("Email and password are required.");
    }

    await db.execute(
      "UPDATE usercredentials SET Password = ? WHERE Email = ?",
      [newPassword, email]
    );

    return res.status(200).json({ message: "Success." });
  } catch (err) {
    console.error("❌ Error in /resetpass:", err);
    return res.status(500).send("Server error.");
  }
});

app.get("/generate-link", async (req, res) => {
  const email = req.query.email || "test@example.com";
  const token = createToken(email);
  const mode = req.query.mode;

  await db.execute(
    "INSERT INTO email_verification_tokens (email, token, process) VALUES (?, ?, ?)",
    [email, token, mode]
  );

  const link = `http://localhost:3000/verify?email=${encodeURIComponent(
    email
  )}&token=${token}&process=${mode}`;

  const mailOptions = {
    from: '"KEPLER DATA SCIENCE" <your-email@gmail.com>',
    to: email,
    subject: mode === "sign" ? "Verify your email" : "Reset your password",
    html: `
    <div style="font-family: Arial, sans-serif;">
      <h3>${mode === "sign" ? "Email Verification" : "Reset Password"}</h3>
      <p>Click the link below to ${
        mode === "sign" ? "verify your email" : "reset your password"
      }:</p>
      <p>
        <a href="${link}" style="color: #1a73e8; text-decoration: underline;" target="_blank">${link}</a>
      </p>
      <p>This link can only be used once.</p>
    </div>
  `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent to", email);
    res.json({ message: "Verification email sent." });
  } catch (err) {
    console.error("❌ Email sending error:", err);
    res.status(500).send("Failed to send email");
  }
});

app.get("/verify", async (req, res) => {
  const { email, token, process } = req.query;

  if (!email || !token) {
    return res.status(400).send("Missing email or token.");
  }

  const [rows] = await db.execute(
    "SELECT * FROM email_verification_tokens WHERE email = ? AND token = ? AND used = FALSE",
    [email, token]
  );

  if (rows.length === 0) {
    return res.status(410).send("Invalid or already used link.");
  }

  await db.execute(
    "UPDATE email_verification_tokens SET used = TRUE WHERE id = ?",
    [rows[0].id]
  );

  // Redirect to frontend signin page
  const redirectUrl = `http://localhost:4200/mycv/?mode=${process}&email=${encodeURIComponent(
    email
  )}&verified=true`;

  res.redirect(redirectUrl);
});

app.use(express.json()); // Important for reading JSON body!

app.post("/emailcheck", async (req, res) => {
  const conn = await db.getConnection();
  try {
    console.log("hii");
    const { email } = req.body;
    console.log(email);

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const [rows, fields] = await conn.query(
      "SELECT COUNT(*) > 0 AS email_exists FROM usercredentials WHERE email = ?",
      [email]
    );

    console.log("✅ Query result:", rows[0].email_exists);

    // Return the boolean result
    return res.json({ exists: rows[0].email_exists === 1 });
  } catch (error) {
    console.error("❌ Error:", error);
    return res.status(500).json({ error: "Server error" });
  } finally {
    if (conn) conn.release();
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../src/index.html"));
});

function areAllFieldsNullExcept(obj) {
  console.log(obj);
  const alwaysExcluded = ["id", "user_id"];

  return Object.entries(obj).every(([key, value]) => {
    // Skip the always excluded fields
    if (alwaysExcluded.includes(key)) return true;

    // Check if value is null or undefined
    return value === null || value === undefined || value == false;
  });
}

async function gettinginfo(user_id) {
  const user = {};
  const conn = await db.getConnection();

  try {
    const [skillRows] = await conn.query(
      "SELECT * FROM skills WHERE user_id = ?",
      [user_id]
    );
    user.skills = skillRows;

    const [rangeRows] = await conn.query(
      "SELECT * FROM selectedNumbers WHERE user_id = ?",
      [user_id]
    );
    user.selectedNumbers = rangeRows;

    const [linksRows] = await conn.query(
      "SELECT * FROM workExperience WHERE user_id = ?",
      [user_id]
    );
    user.workExperience = linksRows;

    const [eduRows] = await conn.query(
      "SELECT * FROM education WHERE user_id = ?",
      [user_id]
    );
    user.education = eduRows;

    const [lanRows] = await conn.query(
      "SELECT * FROM languageFluency WHERE user_id = ?",
      [user_id]
    );
    user.languageFluency = lanRows;

    return user;
  } finally {
    conn.release();
  }
}

async function selectnumbers(data, user_id) {
  const conn = await db.getConnection();
  try {
    for (const item of data) {
      if (!item.id || !item.user_id) {
        await conn.query(
          "INSERT INTO selectednumbers (user_id, skillname, skillrange) VALUES (?, ?, ?)",
          [user_id, item.skillname || null, item.skillrange || 0]
        );
      } else {
        let valuedef = await areAllFieldsNullExcept(item);
        if (valuedef == false) {
          await conn.query(
            "UPDATE selectednumbers SET skillname = ?, skillrange = ? WHERE user_id = ? AND id = ?",
            [
              item.skillname || null,
              item.skillrange || 0,
              item.user_id,
              item.id,
            ]
          );
        } else {
          await conn.query("DELETE FROM selectednumbers where id = ?", [
            item.id,
          ]);
        }
      }
    }
  } finally {
    conn.release();
  }
}

// async function workexp(data, user_id) {
//   // const conn = await db.getConnection();
//   // try {
//   //   for (const item of data) {
//   //     if (!item.id || !item.user_id) {
//   //       await conn.query(
//   //         "INSERT INTO skills(user_id, company, designation, `from`, `to`, location, something) VALUES (?, ?, ?, ?, ?, ?, ?)",
//   //         [
//   //           user_id, item.company || null, item.designation || null,
//   //           item.from || null, item.to || null, item.location || null,
//   //           item.something || null
//   //         ]
//   //       );
//   //     } else {
//   //       let valuedef = await areAllFieldsNullExcept(item ,[item.id,item.user_id] )

//   //       // if (valuedef == false){

//   //       //    await conn.query(
//   //       //   "UPDATE skills SET company = ?, designation = ?, `from` = ?, `to` = ?, location = ?, something = ? WHERE user_id = ? AND id = ?",
//   //       //   [
//   //       //     item.company || null, item.designation || null, item.from || null,
//   //       //     item.to || null, item.location || null, item.something || null,
//   //       //     item.user_id, item.id
//   //       //   ]
//   //       // );
//   //       // }

//   //     }
//   //   }
//   // } finally {

//   //   conn.release();
//   // }
// }

async function education(data, user_id) {
  const conn = await db.getConnection();
  try {
    for (const item of data) {
      if (!item.id || !item.user_id) {
        await conn.query(
          "INSERT INTO education (user_id, degree, grade, graduationyear, school) VALUES (?, ?, ?, ?, ?)",
          [
            user_id,
            item.degree || null,
            item.grade || null,
            item.graduationyear || null,
            item.school || null,
          ]
        );
      } else {
        let valuedef = await areAllFieldsNullExcept(item);
        if (valuedef == false) {
          await conn.query(
            "UPDATE education SET degree = ?, grade = ?, graduationyear = ?, school = ? WHERE user_id = ? AND id = ?",
            [
              item.degree || null,
              item.grade || null,
              item.graduationyear || null,
              item.school || null,
              item.user_id,
              item.id,
            ]
          );
        } else {
          conn.query("DELETE FROM education WHERE id = ?", [item.id]);
        }
      }
    }
  } finally {
    conn.release();
  }
}

async function languagefluency(data, user_id) {
  const conn = await db.getConnection();
  try {
    for (const item of data) {
      if (!item.id || !item.user_id) {
        await conn.query(
          "INSERT INTO languageFluency (user_id, language, can_read, can_write, can_speak, selected) VALUES (?, ?, ?, ?, ?, ?)",
          [
            user_id,
            item.language || null,
            item.can_read || null,
            item.can_write || null,
            item.can_speak || null,
            item.selected || null,
          ]
        );
      } else {
        let valuedef = await areAllFieldsNullExcept(item);
        if (valuedef == false) {
          await conn.query(
            "UPDATE languageFluency SET language = ?, can_read = ?, can_write = ?, can_speak = ?, selected = ? WHERE user_id = ? AND id = ?",
            [
              item.language || null,
              item.can_read || null,
              item.can_write || null,
              item.can_speak || null,
              item.selected || null,
              item.user_id,
              item.id,
            ]
          );
        } else {
          await conn.query("DELETE FROM languageFluency WHERE id = ?", [
            item.id,
          ]);
        }
      }
    }
  } finally {
    conn.release();
  }
}

async function workexperience(data, user_id) {
  const conn = await db.getConnection();
  try {
    for (const item of data) {
      if (!item.id || !item.user_id) {
        await conn.query(
          "INSERT INTO workexperience (user_id, link , linkname) VALUES (?, ?, ?)",
          [user_id, item.link || null, item.linkname || null]
        );
      } else {
        let valuedef = await areAllFieldsNullExcept(item);

        if (valuedef == false) {
          await conn.query(
            "UPDATE workexperience SET link = ?, linkname = ? WHERE user_id = ? AND id = ?",
            [item.link || null, item.linkname || null, item.user_id, item.id]
          );
        } else {
          await conn.query("DELETE FROM workexperience WHERE id = ?", [
            item.id,
          ]);
        }
      }
    }
  } finally {
    conn.release();
  }
}

app.post("/updatedetails", async (req, res) => {
  try {
    const { updatedResumeDetails, user_ids } = req.body;
    console.log(user_ids);
    console.log("helllo");

    if (!updatedResumeDetails)
      return res.status(400).json({ error: "No data provided" });

    if (updatedResumeDetails.skills) {
      const conn = await db.getConnection();
      try {
        for (const item of updatedResumeDetails.skills) {
          if (!item.id || !item.user_id) {
            console.log("may be this");
            await conn.query(
              "INSERT INTO skills (user_id, company, designation, `from`, `to`, location, something) VALUES (?, ?, ?, ?, ?, ?, ?)",
              [
                user_ids,
                item.company || null,
                item.designation || null,
                item.from || null,
                item.to || null,
                item.location || null,
                item.something || null,
              ]
            );
          } else {
            let valuedef = await areAllFieldsNullExcept(item);
            console.log(valuedef);
            if (valuedef == false) {
              console.log(user_ids);
              console.log("yummy");
              await conn.query(
                "UPDATE skills SET company = ?, designation = ?, `from` = ?, `to` = ?, location = ?, something = ? WHERE user_id = ? AND id = ?",
                [
                  item.company || null,
                  item.designation || null,
                  item.from || null,
                  item.to || null,
                  item.location || null,
                  item.something || null,
                  user_ids,
                  item.id,
                ]
              );
            } else {
              await conn.query("DELETE FROM skills WHERE id = ?", [item.id]);
            }
          }
        }
      } finally {
        conn.release();
      }
      delete updatedResumeDetails.skills;
    }

    if (updatedResumeDetails.selectedNumbers) {
      await selectnumbers(updatedResumeDetails.selectedNumbers, user_ids);
      delete updatedResumeDetails.selectedNumbers;
    }

    if (updatedResumeDetails.skills) {
      await workexp(updatedResumeDetails.skills, user_ids);
      delete updatedResumeDetails.skills;
    }

    if (updatedResumeDetails.education) {
      await education(updatedResumeDetails.education, user_ids);
      delete updatedResumeDetails.education;
    }

    if (updatedResumeDetails.workExperience) {
      await workexperience(updatedResumeDetails.workExperience, user_ids);
      delete updatedResumeDetails.workExperience;
    }

    if (updatedResumeDetails.languageFluency) {
      await languagefluency(updatedResumeDetails.languageFluency, user_ids);
      delete updatedResumeDetails.languageFluency;
    }

    const allowedColumns = [
      "aboutyourself",
      "achievements",
      "interests",
      "email",
      "fullname",
      "mobileno",
      "presentloc",
    ];
    const setClauses = [];
    const values = [];

    for (const [key, value] of Object.entries(updatedResumeDetails)) {
      if (allowedColumns.includes(key)) {
        setClauses.push(`\`${key}\` = ?`);
        values.push(value);
      }
    }

    if (setClauses.length > 0) {
      values.push(user_ids);
      console.log(user_ids);
      console.log("hello");
      const conn = await db.getConnection();
      try {
        await conn.query(
          `UPDATE userdata SET ${setClauses.join(
            ", "
          )} WHERE usercredentials_id = ?`,
          values
        );
      } finally {
        conn.release();
      }
    }

    res.status(200).json({ message: "All operations completed successfully" });
  } catch (error) {
    console.error("Error in updatedetails:", error);
    res.status(500).json({ error: "Database operation failed" });
  }
});

app.post("/getdatabyid", async (req, res) => {
  try {
    const { id } = req.body;
    const conn = await db.getConnection();

    try {
      const [results] = await conn.query(
        "SELECT userid from usercredentials where urlid = ?",
        [id]
      );
      if (!results.length)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });

      const [results1] = await conn.query(
        "SELECT * FROM userdata where usercredentials_id = ?",
        [results[0].userid]
      );
      const users = results1.length ? results1[0] : {};

      const data = await gettinginfo(results[0].userid);
      res.status(200).json({ success: true, user: { ...users, ...data } });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error("Error in getdatabyid:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { Email, Password } = req.body;
    const conn = await db.getConnection();

    try {
      const [profileRows] = await conn.query(
        "SELECT u.*, c.urlid , c.userid FROM usercredentials AS c JOIN userdata AS u ON u.usercredentials_id = c.userid WHERE c.Email = ? AND c.Password = ?",
        [Email, Password]
      );

      if (!profileRows.length)
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });

      const users = profileRows[0];
      console.log(users);
      console.log(users.userid);
      const data = await gettinginfo(users.userid);
      res.status(200).json({ success: true, user: { ...users, ...data } });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.post("/changeuserid", async (req, res) => {
  try {
    const { id } = req.body;
    const token = await uid(7);
    const conn = await db.getConnection();

    try {
      await conn.query(
        "UPDATE usercredentials SET urlid = ? WHERE userid = ?",
        [token, id]
      );
      res.json({ token });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error("Error in changeuserid:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.post("/getemails", async (req, res) => {
  const { email } = req.body;
  const conn = await db.getConnection();

  try {
    const [emails] = await conn.query(
      "SELECT Email FROM usercredentials where userid != ?",
      [email]
    );
    res.json({ emails });
  } catch (error) {
    console.error("Error in email:", error);
    res.status(500).json({ success: false, message: "Server error" });
  } finally {
    conn.release();
  }
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
