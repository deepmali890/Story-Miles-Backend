const mongoose = require('mongoose');

const travelStorySchema = new mongoose.Schema({
    title:{
        type: String,
        required: true,
    },
    story:{
        type: String,
        required: true,
    },
    storyImage:{
        type: String,
        required: true,
    },
    visitedLocation:{
        type: [String],
        default: [],
    },
    isFavorite:{
        type: Boolean,
        default: false,
    },
    visitedDate:{
        type: Date,
        required: true,
    },
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
    }
}, {
    timestamps: true
})

const TravelStory = mongoose.model('travelStory', travelStorySchema);

module.exports = TravelStory;
