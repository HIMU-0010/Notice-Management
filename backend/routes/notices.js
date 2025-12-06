const express = require('express');
const router = express.Router();
const {
    createNotice,
    getNotices,
    updateNoticeStatus,
    getNoticeById,
} = require('../controllers/noticeController');
const upload = require('../middleware/upload');

router
    .route('/')
    .post(upload.array('attachments'), createNotice)
    .get(getNotices);

router.route('/:id').get(getNoticeById);
router.route('/:id/status').patch(updateNoticeStatus);

module.exports = router;
