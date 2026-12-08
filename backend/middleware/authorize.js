// authorize('agent'), authorize('customer','admin') ... must run after authGuard
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ success: false, message: `Access denied: requires role ${roles.join(' or ')}` });
    }
    next();
  };
}
module.exports = authorize;
