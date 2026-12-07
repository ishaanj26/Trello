require("dotenv").config();

const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { authMiddleware } = require("./middleware")
const mongoose = require("mongoose");
const { User, Organization } = require("./database/schema/User");

const USERS = [];

const ORGANIZATIONS = [];

const BOARDS = [];

const ISSUES = [];

const app = express();
app.use(express.json());

// CREATE
app.post("/signup", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    try {
        const userExists = await User.findOne({ username });
        if (userExists) {
            res.status(411).json({
                message: "User with this username already exists"
            })
            return;
        }

        User.create({
            username,
            password: bcrypt.hashSync(password, 10)
        })

        res.json({
            message: "You have signed up successfully"
        })
    } catch (e) {
        res.status(500).json({
            message: "Error creating user",
            error: e.message
        })
    }

})

app.post("/signin", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
    try {

        const userExists = await User.findOne({ username });

        if (!userExists || !bcrypt.compareSync(password, userExists.password)) {
            res.status(403).json({
                message: "Incorrect credentials"
            })
            return;
        }


        const token = jwt.sign({
            userId: userExists.id
        }, "attlasiationsupersecret123123password");
        // create a jwt for the user

        res.json({
            token
        })
    } catch (e) {
        res.status(500).json({
            message: "Error signing in",
            error: e.message
        })
    }
})

// AUTHENTICATED ROUTE - MIDDLEWARE
app.post("/organization", authMiddleware, async (req, res) => {
    const title = req.body.title;
    const description = req.body.description;
    try {
        const userId = req.userId;
        await Organization.create({
            title,
            description,
            admin: userId,
            members: []
        })

        res.json({
            message: `Org ${title} created successfully by user ${userId}`,
        })
    } catch (e) {
        res.status(500).json({
            message: "Error creating org",
            error: e.message
        })
    }
})

app.post("/add-member-to-organization", authMiddleware, async (req, res) => {
    const userId = req.userId;
    const organizationId = req.body.organizationId;
    const memerUserUsername = req.body.memerUserUsername;
    try {

        const organization = await Organization.findOne({ _id: organizationId });

        if (!organization || !organization.admin.equals(userId)) {
            res.status(411).json({
                message: "Either this org doesnt exist or you are not an admin of this org"
            })
            return
        }

        const memberUser = await User.findOne({ username: memerUserUsername });

        if (!memberUser) {
            res.status(411).json({
                message: "No user with this username exists in our db"
            })
            return
        }

        organization.members.push(memberUser.id);

        // Organization.updateOne({ _id: organizationId }, { $push: { members: memberUser.id } });

        await organization.save();

        res.json({
            message: "New member added!"
        })
    } catch (e) {
        res.status(500).json({
            message: "Error adding member to org",
            error: e.message
        })
    }
})


//GET endpoints
app.get("/organization", authMiddleware, async (req, res) => {
    const userId = req.userId;
    const organizationId = req.query.organizationId;
    try {
        const organization = await Organization.findById(organizationId);
        console.log(organization);
        console.log(userId);
        if (!organization || !organization.admin.equals(userId)) {
            res.status(411).json({
                message: "Either this org doesnt exist or you are not an admin of this org"
            })
            return
        }
        // To be fixed
        // res.json({
        //     organization: {
        //         ...organization,
        //         members: organization.members.map( memberId => {
        //             const user =  User.findById(memberId);
        //             return {
        //                 id: user.id,
        //                 username: user.username
        //             }
        //         })
        //     }
        // })
    } catch (e) {
        res.status(500).json({
            message: "Error fetching org",
            error: e.message
        })
    }
})

//DELETE -- FIND THE GBUG and fix it
app.delete("/members", authMiddleware, async (req, res) => {
    const userId = req.userId;
    const organizationId = req.body.organizationId;
    const memerUserUsername = req.body.memberUserUsername;
    try {

        const organization = await Organization.findById(organizationId);

        console.log(organization);
        console.log(userId);

        if (!organization || !organization.admin.equals(userId)) {
            res.status(411).json({
                message: "Either this org doesnt exist or you are not an admin of this org"
            })
            return
        }

        const memberUser = User.findOne({ username: memerUserUsername });

        if (!memberUser) {
            res.status(411).json({
                message: "No user with this username exists in our db"
            })
            return
        }

        organization.members = organization.members.filter(user => user.id !== memberUser.id);
        organization.save();
        res.json({
            message: "member deleted!"
        })
    } catch (e) {
        res.status(500).json({
            message: "Error deleting member from org",
            error: e.message
        })
    }
})


app.post("/board", (req, res) => {

})

app.post("/issue", (req, res) => {

})
app.get("/boards", (req, res) => {


})

app.get("/issues", (req, res) => {

})

app.get("/members", (req, res) => {

})


// UPDATE
app.put("/issues", (req, res) => {

})


mongoose.connect(process.env.MONGO_URL).then(() => {
    console.log("Connected to MongoDB");
}).catch((err) => {
    console.error("Error connecting to MongoDB", err);
});

app.listen(3000);
