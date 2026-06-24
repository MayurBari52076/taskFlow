const Task = require('../models/Task');
const User = require('../models/User');
const Invitation = require('../models/Invitation');
const { generateInviteToken } = require('../services/tokenService');
const { sendInviteEmail } = require('../services/emailService');
const { getIO } = require('../sockets/io');
const { notifyTaskRoom, notifyTaskMembers } = require('../sockets/notificationSocket');
const { logActivity } = require('../services/activityService');

const INVITE_EXPIRY_DAYS = 7;

// POST /api/tasks/:id/invite  (owner only)
// body: { emails: ["a@x.com", "b@x.com"] }  (also accepts a single email string)
const sendInvite = async (req, res, next) => {
  try {
    const task = req.task;
    let { emails, role } = req.body;
    const inviteRole = role === 'viewer' ? 'viewer' : 'collaborator';

    if (!emails) return res.status(400).json({ message: 'At least one email is required' });
    if (!Array.isArray(emails)) emails = [emails];
    emails = emails.map((e) => e.toLowerCase().trim()).filter(Boolean);

    const results = [];

    for (const email of emails) {
      // Skip if already a collaborator or the owner
      const existingUser = await User.findOne({ email });
      const alreadyMember =
        task.owner.toString() === existingUser?._id?.toString() ||
        task.collaborators.some((c) => c.user.toString() === existingUser?._id?.toString());

      if (alreadyMember) {
        results.push({ email, status: 'already a member' });
        continue;
      }

      const token = generateInviteToken();
      const expiresAt = new Date(Date.now() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

      await Invitation.create({ taskId: task._id, email, role: inviteRole, token, expiresAt });

      const inviteLink = `${process.env.CLIENT_URL}/invite/${token}`;

      try {
        await sendInviteEmail({ to: email, taskTitle: task.title, inviteLink, inviterName: req.user.name });
        results.push({ email, status: 'invited' });
      } catch (emailErr) {
        // Invitation is still created/valid even if SMTP isn't configured yet (e.g. local dev)
        console.warn(`Could not send invite email to ${email}: ${emailErr.message}`);
        results.push({ email, status: 'invited (email not sent - check SMTP config)', inviteLink });
      }
    }

    return res.status(201).json({ results });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/invite/:token  (public - lets the invitee see what they're being invited to)
const validateInvite = async (req, res, next) => {
  try {
    const invitation = await Invitation.findOne({ token: req.params.token }).populate('taskId', 'title');

    if (!invitation) return res.status(404).json({ message: 'Invitation not found' });
    if (invitation.accepted) return res.status(410).json({ message: 'This invitation has already been used' });
    if (invitation.expiresAt < new Date()) return res.status(410).json({ message: 'This invitation has expired' });

    return res.json({
      taskTitle: invitation.taskId?.title,
      invitedEmail: invitation.email,
      role: invitation.role,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks/invite/:token/accept  (requires login)
const acceptInvite = async (req, res, next) => {
  try {
    const invitation = await Invitation.findOne({ token: req.params.token });

    if (!invitation) return res.status(404).json({ message: 'Invitation not found' });
    if (invitation.accepted) return res.status(410).json({ message: 'This invitation has already been used' });
    if (invitation.expiresAt < new Date()) return res.status(410).json({ message: 'This invitation has expired' });

    // Critical access control: logged-in user's email MUST match the invited email
    if (req.user.email.toLowerCase() !== invitation.email.toLowerCase()) {
      return res.status(403).json({
        message: `This invitation was sent to ${invitation.email}. Please log in with that email to accept it.`,
      });
    }

    const task = await Task.findById(invitation.taskId);
    if (!task) return res.status(404).json({ message: 'Task no longer exists' });

    const alreadyMember =
      task.owner.toString() === req.user._id.toString() ||
      task.collaborators.some((c) => c.user.toString() === req.user._id.toString());

    if (!alreadyMember) {
      task.collaborators.push({ user: req.user._id, role: invitation.role });
      await task.save();

      const io = getIO();
      notifyTaskRoom(io, task._id, 'newCollaborator', {
        taskId: task._id,
        taskTitle: task.title,
        user: { _id: req.user._id, name: req.user.name, avatar: req.user.avatar },
      });
      notifyTaskMembers(io, task, 'notification', {
        type: 'newCollaborator',
        message: `${req.user.name} joined "${task.title}"`,
        taskId: task._id,
      });
      await logActivity(task._id, req.user._id, `joined the task as ${invitation.role}`);
    }

    invitation.accepted = true;
    await invitation.save();

    return res.json({ message: 'Invitation accepted', task });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id/members/:userId  (owner only)
const removeMember = async (req, res, next) => {
  try {
    const task = req.task;
    const { userId } = req.params;

    if (task.owner.toString() === userId) {
      return res.status(400).json({ message: 'Cannot remove the task owner' });
    }

    task.collaborators = task.collaborators.filter((c) => c.user.toString() !== userId);
    await task.save();

    return res.json({ message: 'Member removed', task });
  } catch (err) {
    next(err);
  }
};

module.exports = { sendInvite, validateInvite, acceptInvite, removeMember };
