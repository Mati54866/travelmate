import mongoose from "mongoose";
import GuideProfile from "../models/GuideProfile.js";
import Review from "../models/Review.js";

const syncGuideRating = async (guideId) => {
  const stats = await Review.aggregate([
    {
      $match: {
        // Must cast to ObjectId — aggregate bypasses Mongoose casting
        guideId: new mongoose.Types.ObjectId(String(guideId))
      }
    },
    {
      $group: {
        _id: "$guideId",
        avgRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  const avgRating = stats[0]?.avgRating ?? 0;
  const totalReviews = stats[0]?.totalReviews ?? 0;

  await GuideProfile.findByIdAndUpdate(guideId, {
    rating: Number(avgRating.toFixed(1)),
    totalReviews
  });
};

export default syncGuideRating;
