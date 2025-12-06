const Notice = require('../models/Notice');

// @desc    Create a new notice
// @route   POST /api/notices
// @access  Private
const createNotice = async (req, res) => {
    try {
        const {
            title,
            employeeId,
            employeeName,
            position,
            noticeType,
            publishDate,
            target,
            body,
            status,
        } = req.body;

        // Handle file uploads
        let attachments = [];
        if (req.files) {
            attachments = req.files.map((file) => file.path);
        }

        const notice = new Notice({
            title,
            employeeId,
            employeeName,
            position,
            noticeType,
            publishDate,
            target: JSON.parse(target), // Expecting JSON string for array
            body,
            attachments,
            status: status || 'Published',
        });

        const createdNotice = await notice.save();
        res.status(201).json(createdNotice);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all notices
// @route   GET /api/notices
// @access  Private
const getNotices = async (req, res) => {
    try {
        const { status, department, employee, publishDate, page = 1, limit = 10 } = req.query;
        let query = {};

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Filter by department (searches in target array)
        // The target array contains department names, so we need to check if the department is in the array
        if (department) {
            query.target = department; // MongoDB $in is implicit when comparing array field to a value
        }

        // Filter by employee ID or name (case-insensitive partial match)
        if (employee) {
            query.$or = [
                { employeeId: { $regex: employee, $options: 'i' } },
                { employeeName: { $regex: employee, $options: 'i' } }
            ];
        }

        // Filter by publish date (matches the entire day)
        if (publishDate) {
            // Parse the date string (format: YYYY-MM-DD)
            const startDate = new Date(publishDate);
            startDate.setHours(0, 0, 0, 0); // Start of day

            const endDate = new Date(publishDate);
            endDate.setHours(23, 59, 59, 999); // End of day

            query.publishDate = {
                $gte: startDate,
                $lte: endDate
            };
        }

        // Calculate pagination
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skip = (pageNum - 1) * limitNum;

        // Get total count for pagination
        const total = await Notice.countDocuments(query);

        // Get counts for Active (Published) and Draft notices based on current filters
        // We create separate queries that respect the current filters but override the status
        const publishedQuery = { ...query, status: 'Published' };
        const draftQuery = { ...query, status: 'Draft' };

        const totalPublished = await Notice.countDocuments(publishedQuery);
        const totalDraft = await Notice.countDocuments(draftQuery);

        // Get paginated notices
        const notices = await Notice.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        res.json({
            notices,
            total,
            totalPublished,
            totalDraft,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update notice status
// @route   PATCH /api/notices/:id/status
// @access  Private
const updateNoticeStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const notice = await Notice.findById(req.params.id);

        if (notice) {
            notice.status = status;
            const updatedNotice = await notice.save();
            res.json(updatedNotice);
        } else {
            res.status(404).json({ message: 'Notice not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single notice
// @route   GET /api/notices/:id
// @access  Private
const getNoticeById = async (req, res) => {
    try {
        const notice = await Notice.findById(req.params.id);

        if (notice) {
            res.json(notice);
        } else {
            res.status(404).json({ message: 'Notice not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createNotice,
    getNotices,
    updateNoticeStatus,
    getNoticeById,
};
