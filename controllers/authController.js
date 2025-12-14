const AuthService = require("../services/authServices");

exports.signup = async (req, res) => {
    const {name, email, password } = req.body;
    const response = await AuthService.signup(name ,email, password);
    return res.status(response.status).json(response);
};

exports.signin = async (req, res) => {
    const { email, password } = req.body;
    const response = await AuthService.signin(email, password);

    if (response.token) {
        res.cookie("Authorization", `Bearer ${response.token}`, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 8 * 60 * 60 * 1000
        });
    }

    return res.status(response.status).json(response);
};
exports.signout = async (req, res) => {
    try {
        res.clearCookie("Authorization");
        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Logout failed",
            error: error.message
        });
    }
};
exports.sendVerificationCode = async (req, res) => {
    const response = await AuthService.sendVerificationCode(req.body.email);
    return res.status(response.status).json(response);
};

exports.verifyVerificationCode = async (req, res) => {
    const response = await AuthService.verifyVerificationCode(req.body.email, req.body.providedCode);
    return res.status(response.status).json(response);
};

exports.changePasswords = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.userId;
    const verified = req.user.verified;

    const response = await AuthService.changePasswords(userId, verified, oldPassword, newPassword);
    return res.status(response.status).json(response);
};


exports.sendForgotPasswordCode = async (req, res) => {
    const {email} = req.body;
    const response = await AuthService.forgotPassword(email);
    console.log('The response is ',response);
    return res.status(response.status).json(response);
};

exports.verifyForgotPasswordCode = async (req, res) => {
    const { email, providedCode, newpassword } = req.body;
    const response = await AuthService.resetPassword(email, providedCode, newpassword);
    return res.status(response.status).json(response);
};
