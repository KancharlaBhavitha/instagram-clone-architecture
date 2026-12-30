/**
 *
 * @author Anass Ferrak aka " TheLordA " <ferrak.anass@gmail.com>
 * GitHub repo: https://github.com/TheLordA/Instagram-Clone
 *
 */


const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

module.exports = (req, res, next) => {
    const { authorization } = req.headers;

    if (!authorization) {
        return res.status(401).json({
            error: "You must be logged in."
        });
    }

    const token = authorization.replace("Bearer ", "");

    jwt.verify(token, process.env.JWT_SECRET, async (err, payload) => {
        if (err) {
            return res.status(401).json({
                error: "Your session has expired."
            });
        }

        try {
            const userdata = await User.findById(payload._id);

            if (!userdata) {
                return res.status(401).json({
                    error: "User not found. Please login again."
                });
            }

            req.user = userdata;
            next();

        } catch (error) {
            console.error("LOGIN MIDDLEWARE ERROR:", error);
            return res.status(500).json({
                error: "Authentication failed."
            });
        }
    });
};
