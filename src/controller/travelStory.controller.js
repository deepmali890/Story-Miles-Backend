const getDataUri = require("../utils/datauri");
const cloudinary = require('../config/cloudinary');
const TravelStory = require("../models/travelStory.model");


exports.addStory = async (req, res) => {
    const { title, story, visitedLocation, visitedDate } = req.body;
    if (!title || !story || !visitedLocation || !visitedDate) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const storyImage = req.files && req.files.storyImage ? req.files.storyImage[0] : null

    const parsedVisitedDate = new Date(parseInt(visitedDate));

    try {

        let imageUrl = null;

        if (storyImage) {
            const fileUri = getDataUri(storyImage);
            cloudResponse = await cloudinary.uploader.upload(fileUri, { folder: "travelStories", })
            imageUrl = cloudResponse.secure_url
        }

        const newStory = await TravelStory.create({
            title,
            story,
            storyImage: imageUrl,
            visitedLocation,
            visitedDate: parsedVisitedDate,
            user: req.user._id,
        })

        await newStory.save()

        return res.status(201).json({
            message: "Story created successfully",
            story: newStory
        });

    } catch (error) {
        console.error("Error creating shop:", error);
        return res.status(500).json({
            message: "Something went wrong while creating story",
            error: error.message,
        });

    }
}

exports.getAllStory = async (req, res) => {
    try {
        const story = await TravelStory.find({ user: req.user._id })
        if (!story) {
            return res.status(404).json({
                message: "No story found"
            })
        }

        return res.status(200).json({
            message: "Story fetched successfully",
            story,
            success: true,
        });

    } catch (error) {
        console.error("Error fetching story:", error);
        return res.status(500).json({
            message: "Something went wrong while fetching story",
            error: error.message,
            success: false,
        });
    }
}

exports.editStory = async (req, res) => {
    try {
        const { storyId } = req.params;
        const { title, story, visitedLocation, visitedDate, isFavorite } = req.body;
        const storyImage = req.files && req.files.storyImage ? req.files.storyImage[0] : null;

        const travelStory = await TravelStory.findOne({ _id: storyId, user: req.user._id })
        if (!travelStory) {
            return res.status(404).json({
                message: "Story not found"
            })
        }

        if (storyImage) {
            if (storyImage) {
                if (travelStory.storyImage) {
                    const publicId = travelStory.storyImage.split("/").pop().split(".")[0];
                    await cloudinary.uploader.destroy(`travelStories/${publicId}`);
                }

                const fileUri = getDataUri(storyImage);
                const cloudResponse = await cloudinary.uploader.upload(fileUri, { folder: "travelStories", })
                travelStory.storyImage = cloudResponse.secure_url;

            }
        }

        if (title) travelStory.title = title;
        if (story) travelStory.story = story;
        if (visitedLocation) travelStory.visitedLocation = visitedLocation;
        if (visitedDate) travelStory.visitedDate = visitedDate;
        if (isFavorite !== undefined) travelStory.isFavorite = isFavorite;

        await travelStory.save();
        return res.status(200).json({
            message: "Story updated successfully",
            story: travelStory,
            success: true,
        });

    } catch (error) {
        console.error("Error updating story:", error);
        return res.status(500).json({
            message: "Something went wrong while updating story",
            error: error.message,
        });
    }
}

exports.deleteStory = async (req, res) => {
    try {
        const { storyId } = req.params;

        const travelStory = await TravelStory.findById({ _id: storyId, user: req.user._id })
        if (!travelStory) {
            return res.status(404).json({
                message: "Story not found"
            })
        }

        if (travelStory.storyImage) {
            const publicId = travelStory.storyImage.split("/").pop().split(".")[0];
            await cloudinary.uploader.destroy(`travelStories/${publicId}`);
        }

        await travelStory.deleteOne()
        return res.status(200).json({
            message: "Story deleted successfully",
            success: true,
        })

    } catch (error) {
        console.error("Error deleting story:", error);
        return res.status(500).json({
            message: "Something went wrong while deleting story",
            error: error.message,
            success: false,
        });
    }

}

exports.serachStory = async (req, res) => {
    const { query } = req.query;
    if (!query) {
        return res.status(400).json({
            message: "Search query is required"
        })
    }

    try {
        const matchingStory = await TravelStory.find({
            user: req.user._id,
            $or: [
                { title: { $regex: query, $options: 'i' } },
                { story: { $regex: query, $options: 'i' } },
                { visitedLocation: { $regex: query, $options: 'i' } },
            ],
        }).sort({ isFavorite: -1 })
        if (!matchingStory) {
            return res.status(404).json({
                message: "No story found"
            })
        }
        return res.status(200).json({
            message: "Story fetched successfully",
            story: matchingStory,
            success: true,
        })

    } catch (error) {
        console.error("Error fetching story:", error);
        return res.status(500).json({
            message: "Something went wrong while fetching story",
            error: error.message,
            success: false,
        });

    }


}

exports.filterStoryByDateRAnge = async (req, res) => {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
        return res.status(400).json({
            message: "Start date and end date are required"
        })
    }
    try {
        const start = new Date(parseInt(startDate))
        const end = new Date(parseInt(endDate))
        const filteredStory = await TravelStory.find({
            user: req.user._id,
            visitedDate: {
                $gte: start,
                $lte: end
            }
        }).sort({ isFavorite: -1 })

        if (!filteredStory) {
            return res.status(404).json({
                message: "No story found"
            })
        }
        return res.status(200).json({
            message: "Story fetched successfully",
            story: filteredStory,
            success: true,
        })

    } catch (error) {
        console.error("Error fetching story:", error);
        return res.status(500).json({
            message: "Something went wrong while fetching story",
            error: error.message,
            success: false,
        });

    }
}