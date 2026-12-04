const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: "*"
}));
app.use(express.json());
app.use(express.static('public'));

// File paths
const ADMIN_FILE = './admin.json';
const REPORTS_FILE = './reports.json';
const USERS_FILE = './users.json';

// Load and Save Admin
function loadAdmin(){
    try{
        const data = fs.readFileSync(ADMIN_FILE, 'utf8');
        return JSON.parse(data);
    }catch(err){
        return {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            password: "admin123"
        }
    }
}
function saveAdmin(adminData){
    fs.writeFileSync(ADMIN_FILE, JSON.stringify(adminData, null, 2));
}

// Load and Save Reports
function loadReports(){
    try{
        const data = fs.readFileSync(REPORTS_FILE, 'utf8');
        return JSON.parse(data);
    }catch(err){
        return [];
    }
}
function saveReports(reportData){
    fs.writeFileSync(REPORTS_FILE, JSON.stringify(reportData, null, 2));
}

// Load and Save Users
function loadUsers(){
    try{
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        return JSON.parse(data);
    }catch(err){
        return [];
    }
}
function saveUsers(userData){
    fs.writeFileSync(USERS_FILE, JSON.stringify(userData, null, 2));
}

// Confirmation Page
app.get('/confirm-password-change', (req, res)=>{
    res.send(`
        <html>
            <head>
                <title>Password Change Confirmed</title>
                <style>
                    body{font-family:Arial; text-align:center; margin-top:80px;}
                    .box{background:#dcfce7; padding:30px; border-radius:10px; max-width:500px; margin:0 auto;}
                    h1{color:#166534;}
                    p{margin-top:15px; font-size:18px;}
                </style>
            </head>
            <body>
                <div class="box">
                    <h1>✅ Confirmed!</h1>
                    <p>You have successfully confirmed your password change.</p>
                    <p>You may now close this tab.</p>
                </div>
            </body>
        </html>
    `)
})

// Admin Routes
app.get('/api/admin', (req, res)=>{
    const admin = loadAdmin();
    res.json(admin);
})

app.put('/api/admin/profile', (req, res)=>{
    const admin = loadAdmin();
    admin.firstName = req.body.firstName;
    admin.lastName = req.body.lastName;
    admin.email = req.body.email;
    admin.phone = req.body.phone;
    saveAdmin(admin);
    res.json({success:true, message:"Profile saved!"})
})

app.put('/api/admin/password', async (req, res)=>{
    const admin = loadAdmin();
    const {currentPass, newPass} = req.body;

    if(admin.password !== currentPass){
        return res.json({success:false, message:"Current password is wrong!"})
    }

    if(newPass.length < 8){
        return res.json({success:false, message:"New password must be at least 8 characters!"})
    }

    admin.password = newPass;
    saveAdmin(admin);

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth:{
            user: "camslualhati@gmail.com",
            pass: "cwfy sdmu dzui ties"
        }
    })

    let confirmationLink;
    if(process.env.RENDER_EXTERNAL_HOSTNAME){
        confirmationLink = `https://${process.env.RENDER_EXTERNAL_HOSTNAME}/confirm-password-change`;
    }else{
        confirmationLink = `http://localhost:${PORT}/confirm-password-change`;
    }
    
    const mailOptions = {
        from: "camslualhati@gmail.com",
        to: admin.email,
        subject: "NetHelp: Password Changed Confirmation",
        html: `
            <h3>Hello ${admin.firstName},</h3>
            <p>Your NetHelp admin account password has been successfully updated.</p>
            <p><a href="${confirmationLink}">👉 Click here to confirm the password change</a></p>
            <p>If you did NOT make this change, contact your administrator immediately!</p>
        `
    }

    try{
        await transporter.sendMail(mailOptions);
        res.json({success:true, message:"Password updated! Confirmation link was sent to your email."})
    }catch(error){
        console.log(error);
        res.json({success:true, message:"Password saved! Failed to send confirmation email."})
    }
})

// Reports Routes
app.get('/api/reports', (req, res)=>{
    res.json(loadReports());
})

app.post('/api/reports', (req, res)=>{
    const reports = loadReports();
    const newReport = { id: Date.now(), ...req.body };
    reports.push(newReport);
    saveReports(reports);
    res.json({success:true, data: newReport});
})

// Users Routes
app.get('/api/users', (req, res)=>{
    res.json(loadUsers());
})

app.post('/api/users', (req, res)=>{
    const users = loadUsers();
    const newUser = { id: Date.now(), ...req.body };
    users.push(newUser);
    saveUsers(users);
    res.json({success:true, data: newUser});
})

app.listen(PORT, ()=>{
    console.log(`Server running on port ${PORT}`);
})
