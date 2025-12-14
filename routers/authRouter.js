const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { identifier } = require('../middlewares/identification');

router.post('/signup',authController.signup);
router.post('/signin', authController.signin);
router.post('/signout', authController.signout);

router.patch('/send-verification-code',authController.sendVerificationCode);
router.patch('/verify-verification-code',authController.verifyVerificationCode);
router.patch('/change-password',identifier,authController.changePasswords);

router.patch('/send-forgot-password-code',authController.sendForgotPasswordCode);
router.patch('/verify-forgot-password-code',authController.verifyForgotPasswordCode);

module.exports = router;