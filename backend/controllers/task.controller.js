const { Task, Project, User } = require('../models/associations');
const { Op } = require('sequelize');

exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate, priority, projectId } = req.body;

    // Check if user has access to the project
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const task = await Task.create({
      title,
      description,
      assignedTo,
      dueDate,
      priority,
      projectId,
      createdBy: req.user.id,
      status: 'pending'
    });

    const taskWithDetails = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Project, attributes: ['id', 'name'] }
      ]
    });

    res.status(201).json(taskWithDetails);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getTasks = async (req, res) => {
  try {
    let whereCondition = {};
    
    if (req.user.role !== 'admin') {
      whereCondition = {
        [Op.or]: [
          { assignedTo: req.user.id },
          { createdBy: req.user.id }
        ]
      };
    }

    const tasks = await Task.findAll({
      where: whereCondition,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Project, attributes: ['id', 'name'] },
        { model: User, as: 'creator', attributes: ['id', 'name'] }
      ],
      order: [['dueDate', 'ASC']]
    });

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check authorization
    if (req.user.role !== 'admin' && task.assignedTo !== req.user.id && task.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    // Members can only update status
    if (req.user.role !== 'admin' && req.body.status) {
      await task.update({ status: req.body.status });
    } else if (req.user.role === 'admin') {
      await task.update(req.body);
    } else {
      return res.status(403).json({ message: 'Not authorized to update these fields' });
    }

    const updatedTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Project, attributes: ['id', 'name'] }
      ]
    });

    res.json(updatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Only admin or task creator can delete
    if (req.user.role !== 'admin' && task.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await task.destroy();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    let whereCondition = {};
    
    if (req.user.role !== 'admin') {
      whereCondition = {
        [Op.or]: [
          { assignedTo: req.user.id },
          { createdBy: req.user.id }
        ]
      };
    }

    const tasks = await Task.findAll({ where: whereCondition });
    const now = new Date();

    const stats = {
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.status === 'completed').length,
      pendingTasks: tasks.filter(t => t.status === 'pending').length,
      inProgressTasks: tasks.filter(t => t.status === 'in-progress').length,
      overdueTasks: tasks.filter(t => t.dueDate < now && t.status !== 'completed').length,
      completionRate: tasks.length > 0 
        ? ((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100).toFixed(2)
        : 0
    };

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};