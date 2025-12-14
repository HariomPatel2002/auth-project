const express = require('express');
const router = express.Router();
const { identifier } = require('../middlewares/identification');
const postsController = require('../controllers/postsController');

router.get('/all-posts',postsController.getPosts);
router.get('/single-posts',postsController.singlePosts);
// router.get('/single-post', postsController.signin);

router.post('/create-post',identifier, postsController.createPost);
router.put('/update-post',identifier,postsController.updatePost);

router.delete('/delete-post',identifier,postsController.deletePost);

module.exports = router;