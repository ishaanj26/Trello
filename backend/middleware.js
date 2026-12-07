const jwt = require("jsonwebtoken");

async function authMiddleware  (req, res, next) {
    try{

        const token = req.headers.token; // jwt
        
        const decoded = jwt.verify(token, "attlasiationsupersecret123123password");
        const userId = decoded.userId;
        if (userId) {
            req.userId = userId;
            next();
        } else {
            res.status(403).json({
                message: "Token was incorrect"
            })
        }
    }catch(e){
        res.status(403).json({
            message: "Token was incorrect",
            error: e.message
        })
    }
}

module.exports = {
    authMiddleware: authMiddleware
}