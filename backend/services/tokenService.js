const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const generateInviteToken = () => crypto.randomBytes(32).toString('hex');

const generateJWT = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = { generateInviteToken, generateJWT };
