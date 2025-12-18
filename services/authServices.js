const transport = require("../middlewares/sendMail");
const { signupSchema, signinSchema, acceptCodeSchema, acceptFPCodeSchema,changePasswordSchema } = require("../middlewares/validator");
const User = require('../models/usersModel');
const { doHash, doHashValidation, hmacProcess } = require('../utils/hashing');
const jwt = require('jsonwebtoken');

class AuthService {

    async signup(name, email, password) {
        const { error } = signupSchema.validate({name, email, password });
        if (error) return { status: 401, success: false, message: error.details[0].message };

        const existingUser = await User.findOne({ email });
        if (existingUser) return { status: 401, success: false, message: "User already exists" };

        const hashedPassword = await doHash(password, 12);
        const newUser = new User({name, email, password: hashedPassword });
        const result = await newUser.save();
        result.password = undefined;

        return { status: 201, success: true, message: "Account created successfully", result };
    }

    async signin(email, password) {
        const { error } = signinSchema.validate({ email, password });
        if (error) return { status: 401, success: false, message: error.details[0].message };

        const existingUser = await User.findOne({ email }).select('+password');
        if (!existingUser) return { status: 401, success: false, message: "User does not exist!" };

        const checkPass = await doHashValidation(password, existingUser.password);
        if (!checkPass) return { status: 401, success: false, message: "Invalid credentials" };

        const token = jwt.sign(
            { userId: existingUser._id, email: existingUser.email, verified: existingUser.verified },
            process.env.TOKEN_SECRET,
            { expiresIn: "8h" }
        );

        return { status: 200, success: true, message: "Logged in successfully", token };
    }

    async sendVerificationCode(email) {
        const existingUser = await User.findOne({ email });
        if (!existingUser) return { status: 404, success: false, message: "User does not exist!" };

        if (existingUser.verified) return { status: 400, success: false, message: "Already verified!" };

        const codeValue = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
        const info = await transport.sendMail({
            from: process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
            to: email,
            subject: "Verification Code",
            html: `<h1>${codeValue}</h1>`
        });

        if (info.accepted[0] !== email) return { status: 400, success: false, message: "Code sending failed!" };

        const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET);
        existingUser.verificationCode = hashedCodeValue;
        existingUser.verificationCodeValidation = Date.now();
        await existingUser.save();

        return { status: 200, success: true, message: "Code sent!" };
    }

    async verifyVerificationCode(email, providedCode) {
        const { error } = acceptCodeSchema.validate({ email, providedCode });
        if (error) return { status: 401, success: false, message: error.details[0].message };

        const existingUser = await User.findOne({ email }).select("+verificationCode +verificationCodeValidation");
        if (!existingUser) return { status: 404, success: false, message: "User does not exist!" };

        if (existingUser.verified) return { status: 400, success: false, message: "Already verified!" };

        if (Date.now() - existingUser.verificationCodeValidation > 5 * 60 * 1000)
            return { status: 400, success: false, message: "Code expired!" };

        const hashed = hmacProcess(providedCode.toString(), process.env.HMAC_VERIFICATION_CODE_SECRET);
        if (hashed !== existingUser.verificationCode)
            return { status: 400, success: false, message: "Incorrect code!" };

        existingUser.verified = true;
        existingUser.verificationCode = undefined;
        existingUser.verificationCodeValidation = undefined;
        await existingUser.save();

        return { status: 200, success: true, message: "Account verified!" };
    }

    async forgotPassword(email) {
        const existingUser = await User.findOne({ email });
        if (!existingUser) return { status: 404, success: false, message: "User does not exist!" };

        const codeValue = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
        const info = await transport.sendMail({
            from: process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
            to: email,
            subject: "Forgot Password Code",
            html: `<h1>${codeValue}</h1>`
        });

        if (info.accepted[0] !== email) return { status: 400, success: false, message: "Code sending failed!" };

        const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET);
        existingUser.forgotPasswordCode = hashedCodeValue;
        existingUser.forgotPasswordCodeValidation = Date.now();
        await existingUser.save();

        return { status: 200, success: true, message: "Code sent!" };
    }

    async resetPassword(email, providedCode, newpassword) {
        const { error } = acceptFPCodeSchema.validate({ email, providedCode, newpassword });
        if (error) return { status: 401, success: false, message: error.details[0].message };

        const existingUser = await User.findOne({ email })
            .select("+forgotPasswordCode +forgotPasswordCodeValidation");

        if (!existingUser) return { status: 404, success: false, message: "User not found" };

        if (Date.now() - existingUser.forgotPasswordCodeValidation > 5 * 60 * 1000)
            return { status: 400, success: false, message: "Code expired!" };

        const hashed = hmacProcess(providedCode.toString(), process.env.HMAC_VERIFICATION_CODE_SECRET);
        if (hashed !== existingUser.forgotPasswordCode)
            return { status: 400, success: false, message: "Incorrect code!" };

        const hashedPassword = await doHash(newpassword, 12);
        existingUser.password = hashedPassword;
        existingUser.forgotPasswordCode = undefined;
        existingUser.forgotPasswordCodeValidation = undefined;
        await existingUser.save();

        return { status: 200, success: true, message: "Password reset successful!" };
    }
    async changePasswords(userId, verified, oldPassword, newPassword) {
        try {

            // 1. check verified
            if (!verified) {
                return { status: 401, success: false, message: "User not verified!" };
            }

            // 2. validation
            const { error } = changePasswordSchema .validate({ oldPassword, newPassword });
            if (error) {
                return { status: 401, success: false, message: error.details[0].message };
            }

            // 3. find user
            const existingUser = await User.findOne({ _id: userId }).select('+password');
            if (!existingUser) {
                return { status: 404, success: false, message: "User does not exist!" };
            }

            // 4. validate hashed old password
            const isValid = await doHashValidation(oldPassword, existingUser.password);
            if (!isValid) {
                return { status: 401, success: false, message: "Old password incorrect!" };
            }

            // 5. update password
            const hashedPassword = await doHash(newPassword, 12);
            existingUser.password = hashedPassword;
            await existingUser.save();

            return { status: 200, success: true, message: "Password updated successfully" };

        } catch (error) {
            return { status: 500, success: false, message: "Password update failed!", error: error.message };
        }
    }

}


module.exports = new AuthService();
