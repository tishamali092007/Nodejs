const ApiError = require("../utils/ApiError");

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Please login first.");
    }

    if (!roles.includes(req.user.role)) {
      throw new ApiError(
        403,
        "You do not have permission to access this resource."
      );
    }

    next();
  };
};

module.exports = authorizeRoles;
