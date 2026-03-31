const Commentators = require("../models/commentators");

const getAllCommentators = async () => {
  const commentators = await Commentators.find();
  return commentators;
};

const addCommentator = async ({ commentatorName }) => {
  const commentators = await Commentators.find();
  const maxCommentaryId = commentators.reduce((acc, val) => {
    return val.commentatorId > acc ? val.commentatorId : acc;
  }, 100);
  const result = await Commentators.create({
    commentatorId: maxCommentaryId + 1,
    name: commentatorName,
  });
  return result;
};

module.exports = {
  getAllCommentators,
  addCommentator,
};
